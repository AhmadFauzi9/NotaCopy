import {describe,expect,it} from 'vitest'
import {parseItem} from './parser'
import {answerFollowUp,nextFollowUp} from './followUp'
import {proposalForItem,proposalToItem} from './adapter'
import {readSmartSession} from './session'
import {itemCalculation} from '../../../domain/invoiceCalculation'
import type {SmartCatalog} from './types'
const catalog:SmartCatalog={services:[{id:'a4',name:'Fotokopi A4',code:'FC-A4',kind:'copy',unit:'lembar',category:'Fotokopi',active:true,price:250,duplexPrice:350,volumePricingEnabled:false,tiers:[],paperPricing:{A4:{price:250,duplexPrice:350}}}],paperSizes:[{id:'a4',name:'A4',default:true,favorite:true,active:true}]}
const question=(p:ReturnType<typeof parseItem>)=>nextFollowUp(p,catalog,true)
const answer=(p:ReturnType<typeof parseItem>,raw:string)=>answerFollowUp(p,raw,catalog,true)!
describe('Pertanyaan nama item opsional pada chat',()=>{
 it('FC-F4 6120 satu sisi + Ljk mtsa v2 langsung lengkap tanpa mengulang jumlah',()=>{
  const service={...catalog.services[0]!,id:'f4',name:'Fotocopy F4',code:'FC-F4',price:300,paperPricing:{F4:{price:300,duplexPrice:350}}}
  const c={services:[service],paperSizes:[{...catalog.paperSizes[0]!,id:'f4',name:'F4'}]}
  const p=answerFollowUp(parseItem('FC-F4 6120 satu sisi',c),'Ljk mtsa v2',c,true)!
  expect(nextFollowUp(p,c,true)).toBeNull()
  expect(itemCalculation(proposalToItem(p,c),c.services)?.total).toBe(1836000)
  expect(p.itemName).toBe('Ljk mtsa v2')
 })
 it('jumlah tanpa kata lembar dipertahankan ketika nama item mengandung angka atau ukuran',()=>{
  for(const name of ['Ljk mtsa v2','Latihan A4 v2']){
   const parsed=parseItem('FC-A4 6120 satu sisi',catalog)
   const named=answer(parsed,name)
   expect(question(named)).toBeNull()
   const item=proposalToItem(named,catalog)
   expect(item).toMatchObject({quantity:'6120',itemName:name})
  }
 })
 it('kode layanan saja menanyakan nama terlebih dahulu',()=>{
  const p=parseItem('FC-A4',catalog)
  expect(question(p)).toEqual({slot:'itemName',question:'Apa nama itemnya?',replies:['Lewati']})
  const named=answer(p,'KTP pemohon')
  expect(named.itemName).toBe('KTP pemohon')
  expect(question(named)?.slot).toBe('quantity')
 })
 it.each(['Lewati','tanpa nama'])('lewati sekali, lanjut jumlah/sisi tanpa bertanya ulang: %s',raw=>{
  let p=answer(parseItem('FC-A4',catalog),raw)
  expect(p.itemName).toBeUndefined();expect(p.itemNameSkipped).toBe(true)
  p=answer(p,'3');expect(question(p)?.slot).toBe('side')
  p=answer(p,'satu sisi');expect(question(p)).toBeNull()
  expect(proposalToItem(p,catalog).itemName).toBeUndefined()
 })
 it('input lengkap tanpa nama tetap meminta nama sebelum menambah item',()=>{
  const p=parseItem('FC-A4 3 lembar dua sisi',catalog)
  expect(question(p)?.slot).toBe('itemName')
  const complete=answer(p,'Surat pengantar')
  expect(question(complete)).toBeNull()
  expect(proposalToItem(complete,catalog)).toMatchObject({itemName:'Surat pengantar',doubleQuantity:'3'})
 })
 it('nama pada input awal tidak ditanya kembali dan tidak diganti',()=>{
  const p=parseItem('FC-A4 untuk KTP 3 lembar satu sisi',catalog)
  expect(question(p)).toBeNull()
 })
 it('jawaban berisi parameter tetap diparsing saat menunggu nama',()=>{
  let p=parseItem('FC-A4',catalog)
  p=answer(p,'3 lembar dua sisi')
  expect(p).toMatchObject({quantity:'3',side:'duplex',double:'3'})
  expect(question(p)?.slot).toBe('itemName')
  p=answer(p,'Lewati');expect(question(p)).toBeNull()
 })
 it('pilihan lewati bertahan pada sesi dan item lama tidak dipaksa punya nama saat edit',()=>{
  const p=answer(parseItem('FC-A4 3 lembar satu sisi',catalog),'Lewati')
  const restored=readSmartSession({version:1,entries:[{id:'qa',from:'app',text:'',form:{proposal:p,state:'pending',presentation:'conversation'}}]})
  expect(question(restored.entries[0]!.form!.proposal)).toBeNull()
  expect(question(proposalForItem(proposalToItem(p,catalog)))).toBeNull()
 })
 it('nama tidak boleh menjadi perintah, angka kosong atau melebihi batas',()=>{
  const p=parseItem('FC-A4',catalog)
  expect(answerFollowUp(p,'simpan',catalog,true)).toBeNull()
  expect(answerFollowUp(p,'3',catalog,true)).toBeNull()
  expect(answerFollowUp(p,'a'.repeat(161),catalog,true)).toBeNull()
 })
})
