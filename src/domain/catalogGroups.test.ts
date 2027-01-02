import {describe,it,expect} from 'vitest'
import {catalogGroupOf} from './catalogGroups'
import {newEditorService,serviceEditorPaper} from '../features/services/serviceEditor'
import {serviceDraftIssue} from '../features/services/serviceDraft'
import {fresh,itemCalculation} from './invoiceCalculation'
import {completeInitialPrice} from './initialCatalog'
import {services,paperSizes} from '../repositories/mock/data'

describe('Katalog barang/jasa tersimpan',()=>{
 it('tidak memindahkan layanan satuan lama ke kelompok ATK berdasarkan nama',()=>{
  for(const service of services)expect(catalogGroupOf(service)).toBe('services')
  expect(catalogGroupOf(undefined)).toBe('services')
 })
 it.each(['goods','service'] as const)('membuat draft %s dengan harga wajib diisi, bukan gratis otomatis',type=>{
  const draft=newEditorService(services,type)
  expect(catalogGroupOf(draft)).toBe('items')
  expect(draft.kind).toBe('unit')
  expect(serviceEditorPaper(draft,paperSizes,'A4')).toBe('')
  expect(serviceDraftIssue([...services,draft],services)?.message).toContain('Isi harga')
  const ready={...draft,...completeInitialPrice(draft,'price'),price:2500}
  expect(serviceDraftIssue([...services,ready],services)).toBeNull()
  expect(itemCalculation({...fresh(ready.id,''),quantity:'3'},[ready])?.total).toBe(7500)
 })
 it('menerima Rp0 eksplisit dan menghasilkan kode unik',()=>{
  const first=newEditorService(services,'goods'),second=newEditorService([...services,first],'goods')
  expect(first.code).not.toBe(second.code)
  const free={...first,...completeInitialPrice(first,'price')}
  expect(serviceDraftIssue([free],[])).toBeNull()
 })
 it('snapshot nota tidak mengikuti perubahan harga master',()=>{
  const service={...newEditorService([],'goods'),price:2000,initialPriceFields:[]}
  const item={...fresh(service.id,''),customService:structuredClone(service),quantity:'2'}
  expect(itemCalculation(item,[{...service,price:3000}])?.total).toBe(4000)
 })
 it('mendukung harga grosir satuan tanpa ukuran kertas',()=>{
  const service={...newEditorService([],'goods'),price:2500,initialPriceFields:[],volumePricingEnabled:true,tiers:[{minimumQuantity:1,maximumQuantity:9,price:2500},{minimumQuantity:10,maximumQuantity:null,price:2000}]}
  expect(serviceDraftIssue([service],[])).toBeNull()
  expect(itemCalculation({...fresh(service.id,''),quantity:'10'},[service])?.total).toBe(20000)
 })
})
