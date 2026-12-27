import {describe,expect,it} from 'vitest'
import {wholesaleIncreaseMessage} from './wholesaleWarnings'
import type {PriceTier} from '../../domain/models'
const tiers:PriceTier[]=[{minimumQuantity:1,maximumQuantity:99,price:250,duplexPrice:350},{minimumQuantity:100,maximumQuantity:499,price:225,duplexPrice:275},{minimumQuantity:500,maximumQuantity:null,price:250,duplexPrice:350}]
describe('Peringatan kenaikan tarif grosir',()=>{
 it('memberi peringatan kedua sisi pada kenaikan seperti contoh pengguna',()=>{
  expect(wholesaleIncreaseMessage(tiers,2,'price')).toBe('Tarif satu sisi lebih tinggi dari rentang sebelumnya.')
  expect(wholesaleIncreaseMessage(tiers,2,'duplexPrice')).toBe('Tarif dua sisi lebih tinggi dari rentang sebelumnya.')
 })
 it('penurunan harga normal dan total turun tidak memunculkan peringatan ini',()=>{
  expect(wholesaleIncreaseMessage(tiers,1,'price')).toBeNull()
  expect(wholesaleIncreaseMessage(tiers,1,'duplexPrice')).toBeNull()
 })
 it('harga sama dan rentang pertama tidak diperingatkan',()=>{
  expect(wholesaleIncreaseMessage(tiers,0,'price')).toBeNull()
  expect(wholesaleIncreaseMessage([...tiers.slice(0,2),{...tiers[2]!,price:225}],2,'price')).toBeNull()
 })
 it('satu sisi dan dua sisi dinilai independen tanpa menulis data',()=>{
  const source=structuredClone(tiers),next=[...tiers.slice(0,2),{...tiers[2]!,duplexPrice:250}]
  expect(wholesaleIncreaseMessage(next,2,'price')).toBeTruthy()
  expect(wholesaleIncreaseMessage(next,2,'duplexPrice')).toBeNull()
  expect(tiers).toEqual(source)
 })
 it('harga kosong/invalid ditangani validasi existing, bukan peringatan kenaikan',()=>{
  expect(wholesaleIncreaseMessage([...tiers.slice(0,2),{...tiers[2]!,price:Number.NaN}],2,'price')).toBeNull()
  expect(wholesaleIncreaseMessage([...tiers.slice(0,2),{...tiers[2]!,price:-1}],2,'price')).toBeNull()
  expect(wholesaleIncreaseMessage([{...tiers[0]!,duplexPrice:undefined},tiers[1]!],1,'duplexPrice')).toBeNull()
 })
 it('mendukung layanan satuan dan urutan berdasarkan rentang',()=>{
  expect(wholesaleIncreaseMessage([tiers[2]!,tiers[0]!,tiers[1]!],0,'price',true)).toBe('Tarif layanan lebih tinggi dari rentang sebelumnya.')
 })
})
