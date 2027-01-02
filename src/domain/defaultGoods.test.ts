import {describe,it,expect} from 'vitest'
import {createDefaultGoods,missingDefaultGoods,registerDefaultGoods} from './defaultGoods'
import {completeInitialPrice,unpricedActiveServices} from './initialCatalog'
import {serviceDraftIssue} from '../features/services/serviceDraft'

describe('ATK bawaan tanpa harga',()=>{
 it('langsung mendaftarkan yang belum ada tanpa mengubah harga lama atau input',()=>{
  const old={services:[{...createDefaultGoods()[0]!,id:'user',code:'MY-PULPEN',price:9000,initialPriceFields:[],active:true}],paperSizes:[]},before=structuredClone(old)
  const next=registerDefaultGoods(old)
  expect(next.services).toHaveLength(8);expect(next.services[0]).toEqual(before.services[0]);expect(old).toEqual(before)
  expect(next.defaultGoodsVersion).toBe(1)
 })
 it('marker membuat penghapusan pengguna tetap berlaku dan tidak diturunkan versinya',()=>{
  const registered=registerDefaultGoods({services:[]})
  const deleted={...registered,services:registered.services.slice(1)}
  expect(registerDefaultGoods(deleted).services).toEqual(deleted.services)
  expect(registerDefaultGoods({...deleted,defaultGoodsVersion:2}).defaultGoodsVersion).toBe(2)
 })
 it('pembacaan berulang tidak menambah duplikat',()=>{
  const first=registerDefaultGoods({services:[]})
  expect(registerDefaultGoods(first)).toEqual(first)
 })
 it('menyediakan delapan barang unik yang belum diisi dan nonaktif',()=>{
  const goods=createDefaultGoods();expect(goods).toHaveLength(8)
  expect(new Set(goods.map(s=>s.code)).size).toBe(8)
  expect(goods.every(s=>s.itemType==='goods'&&s.kind==='unit'&&!s.active&&s.initialPriceFields?.includes('price'))).toBe(true)
  expect(unpricedActiveServices(goods)).toEqual([])
  expect(goods.every(s=>!('stock' in s))).toBe(true)
 })
 it('menolak aktivasi dengan harga kosong dan mengizinkan Rp0 eksplisit',()=>{
  const goods=createDefaultGoods(),draft={...goods[0]!,active:true}
  expect(serviceDraftIssue([draft],goods)?.message).toContain('Isi harga')
  expect(serviceDraftIssue([{...draft,...completeInitialPrice(draft,'price')}],goods)).toBeNull()
 })
 it('menambahkan hanya barang yang belum ada dan tidak mengubah harga existing',()=>{
  const existing={...createDefaultGoods()[0]!,price:5000,initialPriceFields:[],active:true},before=structuredClone(existing)
  expect(missingDefaultGoods([existing])).toHaveLength(7)
  expect(existing).toEqual(before)
 })
 it('tidak menggandakan nama atau kode milik pengguna',()=>{
  const goods=createDefaultGoods(),sameCode={...goods[0]!,id:'user',name:'Nama lain'},sameName={...goods[1]!,id:'user2',code:'MY-PNS',name:'  PENSIL '}
  expect(missingDefaultGoods([sameCode,sameName])).toHaveLength(6)
 })
 it('penambahan berulang tidak menggandakan daftar',()=>{
  const once=missingDefaultGoods([]);expect(missingDefaultGoods(once)).toEqual([])
 })
 it('factory tidak berbagi objek atau marker harga',()=>{
  const first=createDefaultGoods();first[0]!.name='Diubah';first[0]!.initialPriceFields!.pop()
  expect(createDefaultGoods()[0]!.name).toBe('Pulpen');expect(createDefaultGoods()[0]!.initialPriceFields).toEqual(['price'])
 })
})
