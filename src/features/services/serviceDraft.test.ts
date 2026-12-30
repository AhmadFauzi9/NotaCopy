import {describe,it,expect} from 'vitest'
import {services} from '../../repositories/mock/data'
import {sameServices,serviceDraftIssue,unitServiceDraft} from './serviceDraft'

describe('Validasi draft layanan sebelum simpan',()=>{
 const stored=()=>structuredClone(services)
 it('membandingkan perubahan tanpa memutasi sumber katalog',()=>{
  const original=stored(),draft=structuredClone(original)
  expect(sameServices(draft,original)).toBe(true)
  draft[0]!.name='Nama di draft'
  expect(sameServices(draft,original)).toBe(false)
  expect(original[0]!.name).toBe('Fotokopi A4')
  expect(serviceDraftIssue(draft,original)).toBeNull()
 })
 it('nama kosong ditolak dan menunjuk layanan yang harus diperbaiki',()=>{
  const original=stored(),draft=structuredClone(original);draft[0]!.name=' '
  expect(serviceDraftIssue(draft,original)).toMatchObject({serviceId:'copy',message:expect.stringContaining('Nama layanan')})
 })
 it.each([Number.NaN,-1,1.5,Number.MAX_SAFE_INTEGER+1])('menolak tarif draft tidak sah %s',value=>{
  const original=stored(),draft=structuredClone(original);draft[0]!.paperPricing!.A4!.price=value
  expect(serviceDraftIssue(draft,original)).toMatchObject({serviceId:'copy',paper:'A4'})
  expect(original[0]!.paperPricing!.A4!.price).toBe(300)
 })
 it('rentang yang diubah pada ukuran lain tetap diperiksa sebelum simpan',()=>{
  const original=stored(),draft=structuredClone(original);draft[0]!.paperPricing!.A3!.tiers![1]!.minimumQuantity=100
  expect(serviceDraftIssue(draft,original)).toMatchObject({serviceId:'copy',paper:'A3'})
 })
 it('tidak memaksa perbaikan layanan lama yang tidak diubah',()=>{
  const original=stored();original[0]!.paperPricing!.A4!.price=-1
  const draft=structuredClone(original);draft[1]!.name='Nama Print baru'
  expect(serviceDraftIssue(draft,original)).toBeNull()
 })
 it('grosir aktif yang seluruh rentangnya kosong ditolak',()=>{
  const original=stored(),draft=structuredClone(original);draft[0]!.tiers=[];draft[0]!.paperPricing={}
  expect(serviceDraftIssue(draft,original)?.message).toContain('Isi rentang')
 })
 it('tarif nol valid dan daftar kosong boleh diperiksa tanpa mengubah transaksi',()=>{
  const original=stored(),draft=structuredClone(original);draft[2]!.price=0
  expect(serviceDraftIssue(draft,original)).toBeNull()
  expect(serviceDraftIssue([],original)).toBeNull()
 })
 it('beralih ke Satuan membuang hanya tarif dua sisi kosong, bukan tarif sah',()=>{
  const service={...stored()[0]!,kind:'unit' as const,duplexPrice:Number.NaN,tiers:[{minimumQuantity:1,maximumQuantity:null,price:200,duplexPrice:Number.NaN}],paperPricing:{A4:{price:200,duplexPrice:350,tiers:[{minimumQuantity:1,maximumQuantity:null,price:200,duplexPrice:350}]}}}
  const draft=unitServiceDraft(service)
  expect(draft.duplexPrice).toBeUndefined()
  expect(draft.tiers[0]!.duplexPrice).toBeUndefined()
  expect(draft.paperPricing!.A4!.duplexPrice).toBe(350)
  expect(draft.paperPricing!.A4!.tiers![0]!.duplexPrice).toBe(350)
  expect(Number.isNaN(service.tiers[0]!.duplexPrice)).toBe(true)
  expect(serviceDraftIssue([draft],[])).toBeNull()
 })
})
