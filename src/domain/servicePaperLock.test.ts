import { describe,expect,it } from 'vitest'
import type { PaperSize,Service } from './models'
import { fixedServicePaper } from './servicePaper'
import { emptyProposal,parseItem } from '../features/smart-input/domain/parser'
import { proposalToItem } from '../features/smart-input/domain/adapter'
import { nextFollowUp } from '../features/smart-input/domain/followUp'
import { itemCalculation } from './invoiceCalculation'

const papers:PaperSize[]=['A4','F4','B5 JIS'].map(name=>({id:name,name,active:true,favorite:false,default:name==='B5 JIS'}))
const service:Service={id:'copy-a4',name:'Fotokopi A4',code:'FC-A4',category:'Fotokopi',kind:'copy',unit:'lembar',price:0,active:true,volumePricingEnabled:false,tiers:[],paperPricing:{A4:{price:250,duplexPrice:350}}}
const catalog={services:[service],paperSizes:papers}
const proposal={...emptyProposal(),serviceId:service.id,quantity:'3',single:'3',double:'0',side:'single' as const}
describe('Kertas paket layanan pada input',()=>{
 it('mengisi kertas paket dari kode, mengabaikan default global',()=>{
  expect(fixedServicePaper(service)).toBe('A4')
  expect(parseItem('FC-A4 satu sisi 3 lembar',catalog).paperSize).toBe('A4')
  const item=proposalToItem(proposal,catalog)
  expect(item.paperSize).toBe('A4')
  expect(itemCalculation(item,catalog.services)?.total).toBe(750)
 })
 it('menolak perubahan ke kertas lain, termasuk saat tarif manual diberikan',()=>{
  expect(()=>proposalToItem({...proposal,paperSize:'F4',manualSingle:'777'},catalog)).toThrow('memakai ukuran A4')
  expect(nextFollowUp({...proposal,paperSize:'F4'},catalog)).toMatchObject({slot:'paper',replies:['A4','Batal']})
 })
 it('tetap mendukung override tarif item pada ukuran paket',()=>{
  const item=proposalToItem({...proposal,paperSize:'A4',manualSingle:'777'},catalog)
  expect(itemCalculation(item,catalog.services)?.total).toBe(2331)
  expect(service.paperPricing?.A4.price).toBe(250)
 })
 it('mempertahankan ukuran layanan custom sekali pakai dan objek sumber',()=>{
  const source={...proposal,customService:{...service,id:'custom',paperPricing:undefined},serviceId:'custom',paperSize:'F4',manualSingle:'500'}
  const before=structuredClone(source)
  expect(proposalToItem(source,catalog).paperSize).toBe('F4')
  expect(source).toEqual(before)
 })
})
