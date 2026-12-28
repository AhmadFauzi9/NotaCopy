import { describe,expect,it } from 'vitest'
import type { Service,Transaction } from './models'
import type { InvoiceSession } from './invoiceSession'
import { fresh,itemCalculation } from './invoiceCalculation'
import { serviceDeletionBlock } from './serviceDeletion'
const service:Service={id:'qa-service',name:'Layanan QA',code:'QA',kind:'unit',category:'QA',unit:'buah',active:true,price:1000,tiers:[],volumePricingEnabled:false}
const item=fresh(service.id,'A4')
const snapshot=itemCalculation(item,[service])!.snapshot
const note:Transaction={id:'QA-1',date:'2026-12-28',status:'Selesai',items:[{name:service.name,quantity:1,price:1000,calculation:snapshot}],discount:0,payments:[]}
const session:InvoiceSession={version:1,requestId:'REQUEST-QA',items:[],customer:'',customerId:'',notes:'',deadline:'',paidAmount:'0',method:'Tunai',invoiceDiscountType:'amount',invoiceDiscount:'0',quickPaper:'A4',checkout:false,dirty:true}
describe('Penghapusan master layanan',()=>{
 it('mengizinkan layanan yang belum dipakai tanpa mengubah data sumber',()=>{
  const before=structuredClone(service)
  expect(serviceDeletionBlock(service,[],null)).toBeNull()
  expect(service).toEqual(before)
 })
 it('menjaga referensi final termasuk nota dibatalkan dan Tempat Sampah',()=>{
  for(const patch of [{},{status:'Dibatalkan' as const},{deletedAt:'2026-12-28'}])expect(serviceDeletionBlock(service,[{...note,...patch}],null)).toContain('nota atau draft')
 })
 it('mengenali nota lama tanpa snapshot berdasarkan nama',()=>{
  expect(serviceDeletionBlock(service,[{...note,items:[{name:service.name,quantity:1,price:1000}]}],null)).toContain('nota atau draft')
 })
 it('melindungi parameter editor draft meski item transaksi belum lengkap',()=>{
  expect(serviceDeletionBlock(service,[{...note,draft:true,items:[],editorContext:{version:1,items:[item]}}],null)).toContain('nota atau draft')
 })
 it('melindungi item dan usulan Smart Chat dalam sesi berjalan',()=>{
  expect(serviceDeletionBlock(service,[],{...session,items:[item]})).toContain('sesi Buat Nota')
  expect(serviceDeletionBlock(service,[],{...session,smartInput:{entries:[{form:{state:'pending',proposal:{serviceId:service.id}}}]}})).toContain('sesi Buat Nota')
 })
 it('tidak memblokir hanya karena percakapan yang sudah dibatalkan',()=>{
  expect(serviceDeletionBlock(service,[],{...session,smartInput:{entries:[{form:{state:'cancelled',proposal:{serviceId:service.id}}}]}})).toBeNull()
 })
 it('layanan lain dan snapshot historis tidak berubah',()=>{
  const before=structuredClone(note)
  expect(serviceDeletionBlock({...service,id:'other',name:'Lainnya'},[note],session)).toBeNull()
  expect(note).toEqual(before)
 })
})
