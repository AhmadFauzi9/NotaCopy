import { describe,it,expect } from 'vitest'
import { servicePaper,servicePapers } from './servicePaper'
import { fresh,itemCalculation } from './invoiceCalculation'
import type { PaperSize,Service } from './models'
const papers:PaperSize[]=['A4','B4','B5 JIS'].map(name=>({id:name,name,active:true,favorite:false,default:name==='B5 JIS'}))
const service:Service={id:'copy-a4',code:'FC-A4',name:'Fotocopy A4',category:'Fotokopi',kind:'copy',unit:'lembar',price:0,duplexPrice:0,tiers:[],volumePricingEnabled:false,active:true,paperPricing:{A4:{price:250,duplexPrice:350}}}
describe('Ukuran milik layanan',()=>{
 it('A4/B4 terkonfigurasi mengalahkan default global dan preferensi ukuran tidak cocok',()=>{
  expect(servicePaper(service,papers,'B5 JIS')).toBe('A4')
  expect(servicePapers(service,papers).map(p=>p.name)).toEqual(['A4'])
  expect(servicePaper({...service,paperPricing:{B4:{price:500,duplexPrice:800}}},papers)).toBe('B4')
 })
 it('layanan banyak ukuran mempertahankan pilihan yang cocok, legacy tetap dapat memakai default global',()=>{
  expect(servicePaper({...service,paperPricing:{A4:{price:250},B4:{price:500}}},papers,'B4')).toBe('B4')
  expect(servicePaper({...service,paperPricing:undefined},papers)).toBe('B5 JIS')
  expect(servicePaper(service,papers.map(p=>({...p,active:false})))).toBe('')
 })
 it('kartu dan item baru mengambil tarif ukuran; halaman/rangkap tetap memakai engine existing',()=>{
  const item={...fresh(service.id,servicePaper(service,papers)),mode:'sheets' as const,quantity:'3',doubleQuantity:'0'}
  expect(itemCalculation(item,[service])?.total).toBe(750)
  expect(itemCalculation({...item,quantity:'0',doubleQuantity:'3'},[service])?.total).toBe(1050)
  expect(itemCalculation({...item,mode:'pages',pages:'3',copies:'1',sidedness:'single'},[service])?.total).toBe(750)
  expect(itemCalculation({...item,mode:'pages',pages:'3',copies:'1',sidedness:'duplex'},[service])?.total).toBe(600)
 })
})
