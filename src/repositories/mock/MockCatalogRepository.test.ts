import {afterEach,describe,expect,it,vi} from 'vitest'
import {MockCatalogRepository} from './MockCatalogRepository'
import {paperSizes,services} from './data'
import {tierForQuantity,validateTiers} from '../../domain/calculationEngine'
import type {CatalogData} from '../CatalogRepository'

const key='notacopy-demo-catalog-v1'
function legacyCatalog():CatalogData {
 const catalog=structuredClone({services,paperSizes})
 for(const service of catalog.services.filter(s=>s.id==='copy'||s.id==='print')){
  service.tiers=service.id==='copy'
   ?[{minimumQuantity:1,price:300,duplexPrice:500},{minimumQuantity:100,price:250,duplexPrice:400},{minimumQuantity:500,price:200,duplexPrice:350}]
   :[{minimumQuantity:1,price:500,duplexPrice:800},{minimumQuantity:100,price:450,duplexPrice:700},{minimumQuantity:500,price:400,duplexPrice:600}]
  for(const rate of Object.values(service.paperPricing??{}))rate.tiers=service.tiers.map(tier=>({...tier,price:Math.round(tier.price*rate.price/service.price),duplexPrice:Math.round(tier.duplexPrice! * rate.duplexPrice! / service.duplexPrice!)}))
 }
 return catalog
}
function storage(catalog?:CatalogData){
 const raw=catalog?JSON.stringify(catalog):null
 const api={getItem:vi.fn((name:string)=>name===key?raw:null),setItem:vi.fn(),removeItem:vi.fn()}
 vi.stubGlobal('localStorage',api)
 return {raw,api}
}
afterEach(()=>vi.unstubAllGlobals())
describe('default dua rentang grosir katalog demo',()=>{
 it('katalog awal dan semua ukuran memakai dua rentang yang valid',()=>{
  storage()
  for(const service of new MockCatalogRepository().list().services.filter(s=>s.volumePricingEnabled)){
   for(const tiers of [service.tiers,...Object.values(service.paperPricing??{}).map(rate=>rate.tiers??[])]){
    expect(tiers.map(t=>[t.minimumQuantity,t.maximumQuantity])).toEqual([[1,100],[101,null]])
    expect(validateTiers(tiers,true)).toEqual([])
   }
   expect(tierForQuantity(service,100)?.price).toBe(service.price)
   expect(tierForQuantity(service,101)?.price).toBe(service.tiers[1]!.price)
   expect(tierForQuantity(service,1000)?.price).toBe(service.tiers[1]!.price)
  }
 })
 it('mengenali hanya data contoh lama yang persis sama tanpa menimpa storage',()=>{
  const legacy=legacyCatalog(),{raw,api}=storage(legacy)
  const catalog=new MockCatalogRepository().list()
  expect(catalog.services.find(s=>s.id==='copy')?.tiers).toHaveLength(2)
  expect(catalog.services.find(s=>s.id==='print')?.paperPricing?.A4?.tiers).toHaveLength(2)
  expect(api.setItem).not.toHaveBeenCalled()
  expect(api.removeItem).not.toHaveBeenCalled()
  expect(JSON.stringify(legacy)).toBe(raw)
  expect(new MockCatalogRepository().list()).toEqual(catalog)
 })
 it.each(['nama','tarif','rentang','ukuran'] as const)('mempertahankan seluruh layanan lama dengan perubahan %s',change=>{
  const legacy=legacyCatalog(),copy=legacy.services.find(s=>s.id==='copy')!
  if(change==='nama')copy.name='Fotokopi milik pengguna'
  if(change==='tarif')copy.price=325
  if(change==='rentang')copy.tiers[2]!.price=175
  if(change==='ukuran')copy.paperPricing!.A4!.tiers![2]!.duplexPrice=340
  storage(legacy)
  expect(new MockCatalogRepository().list().services.find(s=>s.id==='copy')).toEqual(copy)
 })
 it('layanan custom tiga rentang tetap utuh, bahkan jika tarifnya menyerupai demo',()=>{
  const legacy=legacyCatalog(),custom={...structuredClone(legacy.services[0]!),id:'custom-user',name:'Tarif saya'}
  legacy.services.push(custom)
  storage(legacy)
  const actual=new MockCatalogRepository().list().services.find(s=>s.id===custom.id)!
  expect(actual).toEqual(custom)
  expect(tierForQuantity(actual,600)?.price).toBe(200)
 })
})
