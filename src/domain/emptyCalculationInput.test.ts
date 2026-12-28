import {describe,expect,it} from 'vitest'
import {parseIntegerInput,parseQuantityInput} from './calculationEngine'
import {fresh,itemCalculation} from './invoiceCalculation'
import type {Service} from './models'

const service:Service={id:'qa',name:'Fotokopi A4',code:'QA',category:'Fotokopi',unit:'lembar',kind:'copy',price:250,duplexPrice:350,volumePricingEnabled:false,tiers:[],active:true}
const sheets={...fresh(service.id),mode:'sheets' as const,quantity:'3',doubleQuantity:'',discount:''}
describe('Kolom perhitungan kosong',()=>{
 it('jumlah dan diskon kosong bernilai nol, tarif tetap wajib diisi',()=>{
  expect(parseQuantityInput('')).toBe(0)
  expect(parseQuantityInput('  ')).toBe(0)
  expect(Number.isNaN(parseIntegerInput(''))).toBe(true)
  expect(Number.isNaN(parseQuantityInput('abc'))).toBe(true)
 })
 it('sisi tidak dipakai dan diskon kosong tidak menggagalkan jumlah yang sudah diisi',()=>{
  expect(itemCalculation(sheets,[service])?.total).toBe(750)
  expect(itemCalculation({...sheets,quantity:'',doubleQuantity:'3'},[service])?.total).toBe(1050)
 })
 it('seluruh jumlah nol atau kosong tidak menghasilkan item nol rupiah',()=>{
  expect(itemCalculation({...sheets,quantity:''},[service])).toBeNull()
  expect(itemCalculation({...sheets,quantity:'0',doubleQuantity:'0'},[service])).toBeNull()
  expect(itemCalculation({...sheets,mode:'pages',pages:'3',copies:''},[service])).toBeNull()
 })
 it('override kosong tetap memakai tarif otomatis, bukan tarif nol',()=>{
  expect(itemCalculation(sheets,[service])?.snapshot).toMatchObject({unitPrice:250,subtotal:750})
  expect(itemCalculation(sheets,[{...service,price:Number.NaN}])).toBeNull()
 })
 it('jumlah negatif dan pecahan tetap ditolak',()=>{
  expect(itemCalculation({...sheets,quantity:'-3'},[service])).toBeNull()
  expect(itemCalculation({...sheets,quantity:'1.5'},[service])).toBeNull()
 })
 it('halaman/rangkap wajib positif dan snapshot sumber tidak berubah',()=>{
  const before=structuredClone(sheets)
  expect(itemCalculation({...sheets,mode:'pages',pages:'3',copies:'2'},[service])?.total).toBe(1500)
  expect(itemCalculation({...sheets,mode:'pages',pages:'',copies:'2'},[service])).toBeNull()
  expect(sheets).toEqual(before)
 })
})
