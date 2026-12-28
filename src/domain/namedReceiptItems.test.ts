import {describe,expect,it} from 'vitest'
import {createReceiptDocument,groupReceiptRows,receiptPageHeightMm} from './receiptDocument'
import {fresh,itemCalculation} from './invoiceCalculation'
import {demoSettings} from './defaultSettings'
import type {LineItem,Service,Transaction} from './models'
import {parseSmartInput,parseItem} from '../features/smart-input/domain/parser'
import {proposalForItem,proposalToItem} from '../features/smart-input/domain/adapter'
import {answerFollowUp,unknownServiceProposal} from '../features/smart-input/domain/followUp'
import {readSmartSession} from '../features/smart-input/domain/session'
import {MockTransactionRepository} from '../repositories/mock/MockTransactionRepository'

const a4:Service={id:'qa-a4',code:'FC-A4',name:'Fotokopi A4',category:'Fotokopi',unit:'lembar',kind:'copy',price:250,duplexPrice:350,active:true,volumePricingEnabled:true,tiers:[{minimumQuantity:1,maximumQuantity:9,price:250,duplexPrice:350},{minimumQuantity:10,maximumQuantity:null,price:200,duplexPrice:300}],paperPricing:{A4:{price:250,duplexPrice:350,tiers:[{minimumQuantity:1,maximumQuantity:9,price:250,duplexPrice:350},{minimumQuantity:10,maximumQuantity:null,price:200,duplexPrice:300}]}}}
const f4:Service={...a4,id:'qa-f4',code:'FC-F4',name:'Fotokopi F4',paperPricing:{F4:{price:350,duplexPrice:450}},volumePricingEnabled:false}
const catalog={services:[a4,f4],paperSizes:['A4','F4'].map(name=>({id:name,name,active:true,default:name==='A4',favorite:true}))}
function line(service:Service,paper:string,itemName:string,quantity:string):LineItem {
 const item={...fresh(service.id,paper),mode:'sheets' as const,quantity,doubleQuantity:'0',itemName}
 const result=itemCalculation(item,catalog.services)!
 return{id:item.id,name:service.name,itemName,quantity:result.quantity,price:result.unitPrice,paperSize:paper,calculation:result.snapshot}
}
function transaction():Transaction{return{id:'NC-QA',date:'2026-12-28T01:00:00Z',items:[line(a4,'A4','KTP','5'),line(f4,'F4','Surat pengantar','10'),line(a4,'A4','Ijazah','10')],discount:100,status:'Menunggu',payments:[{id:'qa-payment',amount:1000,date:'2026-12-28',method:'Tunai'}]}}
describe('Nama item dan pengelompokan nota',()=>{
 it.each(['Fotocopy A4 untuk KTP 5 lembar satu sisi','Fotocopy A4 5 lembar satu sisi untuk KTP'])('nama item tidak ikut dihitung atau dianggap kata layanan: %s',raw=>{
  const parsed=parseSmartInput(raw,catalog)
  expect(parsed.type).toBe('items')
  if(parsed.type!=='items')throw new Error('Parser')
  const item=proposalToItem(parsed.items[0]!,catalog)
  expect(item.itemName).toBe('KTP');expect(itemCalculation(item,catalog.services)?.total).toBe(1250)
  expect(proposalForItem(item).itemName).toBe('KTP')
 })
 it('nama dengan angka/dan/kata pembayaran tetap nama, bukan jumlah atau perintah',()=>{
  const parsed=parseSmartInput('Fotocopy A4 untuk Bab 2 dan Catatan pembayaran 5 lembar satu sisi',catalog)
  expect(parsed.type).toBe('items')
  if(parsed.type==='items')expect(parsed.items[0]).toMatchObject({itemName:'Bab 2 dan Catatan pembayaran',quantity:'5'})
 })
 it('percakapan bertahap mempertahankan nama tanpa mengganti tarif',()=>{
  let proposal=parseItem('Fotocopy A4 untuk Surat pengantar',catalog)
  proposal=answerFollowUp(proposal,'5',catalog)!
  proposal=answerFollowUp(proposal,'satu sisi',catalog)!
  expect(proposalToItem(proposal,catalog).itemName).toBe('Surat pengantar')
 })
 it('nama item tidak menjadi nama master ketika layanan belum terdaftar',()=>{
  const proposal=unknownServiceProposal('Laminasi untuk KTP 3 buah',catalog)
  expect(proposal?.customService?.name).toBe('laminasi')
  expect(proposal?.itemName).toBe('KTP')
 })
 it('A4/F4 terpisah, nama layanan sekali per kelompok dan urutan subitem tetap',()=>{
  const source=transaction(),before=structuredClone(source)
  const receipt=createReceiptDocument(source,demoSettings),groups=groupReceiptRows(receipt.rows)
  expect(groups.map(g=>g.name)).toEqual(['Fotokopi A4','Fotokopi F4'])
  expect(groups[0]!.rows.map(r=>r.itemName)).toEqual(['KTP','Ijazah'])
  expect(groups[0]!.amount).toBe(3250) // 5x250 + 10x200, bukan 15x200.
  expect(receipt.subtotal).toBe(6750);expect(receipt.total).toBe(6650)
  expect(receipt.received).toBe(1000);expect(receipt.remaining).toBe(5650)
  expect(source).toEqual(before)
 })
 it('diskon per item tetap pada subitemnya dan subtotal kelompok memakai snapshot',()=>{
  const source=transaction();source.items[0]!.calculation!.discountAmount=250
  const groups=groupReceiptRows(createReceiptDocument(source,demoSettings).rows)
  expect(groups[0]!.rows[0]!.discount).toBe(250);expect(groups[0]!.amount).toBe(3000)
 })
 it('nota lama tanpa nama dan layanan berbeda dengan nama sama tetap aman',()=>{
  const source=transaction();delete source.items[0]!.itemName
  source.items[2]!.calculation!.serviceId='different-service'
  const receipt=createReceiptDocument(source,demoSettings)
  expect(receipt.rows[0]!.itemName).toBeUndefined()
  expect(groupReceiptRows(receipt.rows)).toHaveLength(3)
 })
 it('nama panjang ikut diperhitungkan untuk tinggi thermal tanpa mengganti jumlah',()=>{
  const source=transaction(),receipt=createReceiptDocument(source,demoSettings)
  const height=receiptPageHeightMm(receipt)
  source.items[0]!.itemName='Nama item panjang '.repeat(8)
  expect(receiptPageHeightMm(createReceiptDocument(source,demoSettings))).toBeGreaterThan(height)
 })
 it('nama melekat pada snapshot chat dan format sesi lama tetap diterima',()=>{
  const proposal=parseItem('Fotocopy A4 untuk KTP',catalog)
  const session=readSmartSession({version:1,entries:[{id:'qa',from:'app',text:'',form:{proposal,state:'pending'}}]})
  expect(session.entries[0]!.form!.proposal.itemName).toBe('KTP')
  expect(()=>proposalToItem({...proposal,itemName:'a'.repeat(161)},catalog)).toThrow(/160/)
 })
 it('repository menyimpan nama dan snapshot tanpa menghitung ulang',async()=>{
  const repository=new MockTransactionRepository(),source=transaction()
  const saved=await repository.save(source)
  const loaded=saved.find(t=>t.id===source.id)!
  expect(loaded.items).toEqual(source.items)
 })
})
