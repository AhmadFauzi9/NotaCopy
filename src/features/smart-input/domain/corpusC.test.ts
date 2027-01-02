import {describe,it,expect} from 'vitest'
import {parseSmartInput} from './parser'
import {proposalToItem} from './adapter'
import {answerFollowUp,nextFollowUp,unknownServiceProposal} from './followUp'
import {resetInvalidNumericProposal} from './numericInput'
import {parseConversation} from './conversation'
import {services,paperSizes} from '../../../repositories/mock/data'
import type {Service} from '../../../domain/models'
import type {SmartCatalog} from './types'
const unit=(id:string,name:string,unit:string):Service=>({id,code:`ATK-${id.toUpperCase()}`,name,unit,kind:'unit',itemType:'goods',category:'ATK',active:true,price:2000,tiers:[],volumePricingEnabled:false})
const catalog:SmartCatalog={paperSizes,services:[...services,unit('pulpen','Pulpen','pcs'),unit('pensil','Pensil','pcs'),unit('kertas','Kertas HVS','rim'),unit('gabung','Cetak dan jilid','paket')]}
describe('Tahap C: corpus ambigu, ATK dan multi-item',()=>{
 it.each([
  'fc a4 10 lembar 20 lembar satu sisi','fc a4 10 lembar dan 20 lembar satu sisi',
  'fc a4 10 lembar satu sisi 99','fc a4 1 sisi 5 lembar 9',
  'pulpen 2 pcs 3 pcs','pulpen 2 pcs dan 3 pcs','pulpen 2 3 pcs','pulpen 2 pcs 3000',
  'pulpen 2 pak','pensil 3 dus','Kertas HVS 2 pcs',
  'fc a4 5 lembar satu sisi, pensil 2 pcs 3 pcs',
 ])('meminta klarifikasi tanpa usulan angka parsial: %s',message=>{
  const before=structuredClone(catalog),intent=parseSmartInput(message,catalog)
  expect(intent.type).toBe('clarify');expect(catalog).toEqual(before)
 })
 it.each(['pulpen 2 pcs','PULPEN dua buah','ATK-PULPEN 3 pcs','pensil 4 buah','Kertas HVS 2 rim','Cetak dan jilid 2 paket'])('satuan katalog dan nama utuh: %s',message=>{
  const intent=parseSmartInput(message,catalog);expect(intent.type).toBe('items');if(intent.type!=='items')return
  expect(intent.items).toHaveLength(1);expect(intent.items[0]?.issue).toBeUndefined();expect(()=>proposalToItem(intent.items[0]!,catalog)).not.toThrow()
 })
 it.each([',',';',' dan ','\n','\r\n'])('beberapa item dengan pemisah %j',separator=>{
  const intent=parseSmartInput(`pulpen 2 pcs${separator}pensil 3 pcs`,catalog);expect(intent.type).toBe('items');if(intent.type!=='items')return
  expect(intent.items.map(p=>p.serviceId)).toEqual(['pulpen','pensil']);expect(intent.items.map(p=>proposalToItem(p,catalog).quantity)).toEqual(['2','3'])
 })
 it('gabungan sisi yang jelas tetap satu item',()=>{const intent=parseSmartInput('fc a4 1 sisi 10 lembar dan 2 sisi 20 lembar',catalog);expect(intent.type).toBe('items');if(intent.type==='items'){expect(intent.items).toHaveLength(1);expect(proposalToItem(intent.items[0]!,catalog)).toMatchObject({quantity:'10',doubleQuantity:'20'})}})
 it('jawaban kemasan yang berbeda tidak mengganti jumlah pcs',()=>{const intent=parseSmartInput('pulpen',catalog);if(intent.type!=='items')throw Error('fixture');expect(answerFollowUp(intent.items[0]!,'2 pak',catalog)).toBeNull();expect(nextFollowUp(intent.items[0]!,catalog)?.slot).toBe('quantity')})
 it('koreksi eksplisit dengan dua jumlah tidak mengubah item',()=>{const intent=parseSmartInput('pulpen 2 pcs',catalog);if(intent.type!=='items')throw Error('fixture');const item=proposalToItem(intent.items[0]!,catalog),before=structuredClone(item);expect(parseConversation('ubah item 1 3 pcs 4 pcs',catalog,[item]).type).toBe('clarify');expect(item).toEqual(before)})
 it.each(['pulpen 2 pcs 3 pcs','stempel 2 buah 3 buah','pulpen 2 3 pcs','pulpen 2 pcs pensil 3 pcs'])('pesan ambigu tidak dialihkan menjadi barang custom: %s',raw=>expect(unknownServiceProposal(raw,catalog)).toBeNull())
 it.each(['pulpen pensil 2 pcs','pulpen 2 pcs pensil 3 pcs','ATK-PULPEN ATK-PENSIL 2 pcs'])('layanan eksplisit tanpa pemisah tidak dipilih diam-diam: %s',raw=>expect(parseSmartInput(raw,catalog).type).toBe('clarify'))
 it('sesi ambigu lama tidak dapat diterapkan dengan menghapus issue saja',()=>{const intent=parseSmartInput('pulpen 2 pcs',catalog);if(intent.type!=='items')throw Error('fixture');const p={...intent.items[0]!,source:'pulpen 2 pcs 3 pcs'};expect(()=>proposalToItem(p,catalog)).toThrow();const reset=resetInvalidNumericProposal(p,catalog);expect(reset.quantity).toBe('');expect(reset.source).toBe('');expect(()=>proposalToItem(reset,catalog)).toThrow()})
 it('katalog dua layanan bernama sama tetap meminta identitas',()=>{const c={...catalog,services:[...catalog.services,{...unit('lain','Pulpen','pcs'),code:'PULPEN-LAIN'}]},intent=parseSmartInput('pulpen 2 pcs',c);expect(intent.type).toBe('items');if(intent.type==='items'){expect(intent.items[0]?.serviceId).toBe('');expect(()=>proposalToItem(intent.items[0]!,c)).toThrow()}})
 it.each(['fotocopy','potokopi','fotocpy','fotokpi','fc'].flatMap(alias=>[1,50].flatMap(count=>[1,2].map(side=>({text:`${alias} a4 ${count} lbr ${side} sisi`,count,side})))))('variasi fotokopi $text',({text,count,side})=>{const intent=parseSmartInput(text,catalog);expect(intent.type).toBe('items');if(intent.type==='items'){const item=proposalToItem(intent.items[0]!,catalog);expect(Number(side===1?item.quantity:item.doubleQuantity)).toBe(count)}})
 it.each([1,2,10,50].flatMap(count=>['pcs','buah'].flatMap(label=>['pulpen','pensil'].map(name=>({text:`${name} ${count} ${label}`,count})))))('jumlah katalog ATK $text',({text,count})=>{const intent=parseSmartInput(text,catalog);expect(intent.type).toBe('items');if(intent.type==='items')expect(proposalToItem(intent.items[0]!,catalog).quantity).toBe(String(count))})
 it.each([',',';',' dan ','\n'])('nama dengan dan di dalam pesan campuran %j',separator=>{const intent=parseSmartInput(`Cetak dan jilid 2 paket${separator}pulpen 3 pcs`,catalog);expect(intent.type).toBe('items');if(intent.type==='items'){expect(intent.items.map(p=>p.serviceId)).toEqual(['gabung','pulpen']);expect(intent.items.map(p=>proposalToItem(p,catalog).quantity)).toEqual(['2','3'])}})
 it('pertanyaan lanjutan menerima satuan rim yang diatur di katalog',()=>{const intent=parseSmartInput('Kertas HVS',catalog);if(intent.type!=='items')throw Error('fixture');const next=answerFollowUp(intent.items[0]!,'2 rim',catalog);expect(next?.quantity).toBe('2');expect(proposalToItem(next!,catalog).quantity).toBe('2')})
 it.each(['3 pcs','3 buah','3'])('koreksi jumlah ATK dengan konteks %s',quantity=>{const intent=parseSmartInput('pulpen 2 pcs',catalog);if(intent.type!=='items')throw Error('fixture');const item=proposalToItem(intent.items[0]!,catalog);expect(parseConversation('yang tadi jadi '+quantity,catalog,[item])).toMatchObject({type:'correct',index:0,patch:{quantity:'3'}})})
 it('koreksi konteks tidak mengonversi pak menjadi pcs',()=>{const intent=parseSmartInput('pulpen 2 pcs',catalog);if(intent.type!=='items')throw Error('fixture');expect(parseConversation('yang tadi jadi 3 pak',catalog,[proposalToItem(intent.items[0]!,catalog)]).type).toBe('clarify')})
 it('koreksi nomor item tetap memeriksa satuan katalog',()=>{const intent=parseSmartInput('pulpen 2 pcs',catalog);if(intent.type!=='items')throw Error('fixture');const item=proposalToItem(intent.items[0]!,catalog);expect(parseConversation('ubah item 1 3 pak',catalog,[item]).type).toBe('clarify');expect(parseConversation('ubah item 1 3 pcs',catalog,[item])).toMatchObject({type:'correct',index:0,patch:{quantity:'3'}})})
 it.each(['fc a4 2 pak satu sisi','fc a4 2 pcs satu sisi','print a4 2 dus dua sisi'])('satuan fisik berbeda meminta klarifikasi %s',message=>expect(parseSmartInput(message,catalog).type).toBe('clarify'))
 it('koreksi jumlah tidak mengabaikan permintaan layanan yang berbeda',()=>{const intent=parseSmartInput('fc a4 2 lembar satu sisi',catalog);if(intent.type!=='items')throw Error('fixture');const item=proposalToItem(intent.items[0]!,catalog);expect(parseConversation('ubah item 1 pulpen 3 pcs',catalog,[item]).type).toBe('clarify');expect(item.serviceId).toBe('copy')})
 it('typo yang sudah cocok ke katalog tidak dialihkan menjadi barang baru',()=>{const intent=parseSmartInput('pulpeen 2 pcs',catalog);expect(intent.type).toBe('items');if(intent.type==='items'){expect(intent.items[0]?.serviceId).toBe('pulpen');expect(intent.items[0]?.issue).toBeTruthy()}expect(unknownServiceProposal('pulpeen 2 pcs',catalog)).toBeNull();expect(unknownServiceProposal('Stempel 2 buah',catalog)?.customService?.name).toBe('stempel')})
})
