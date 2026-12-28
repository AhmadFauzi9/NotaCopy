import {describe,expect,it} from 'vitest'
import {discountLabel,savedDiscountInput} from './discountPresentation'
import {createReceiptDocument} from './receiptDocument'
import {demoSettings} from './defaultSettings'
import type {Transaction} from './models'
import {MockTransactionRepository} from '../repositories/mock/MockTransactionRepository'
const transaction:Transaction={id:'DISCOUNT-QA',date:'2026-12-28T01:00:00Z',items:[{name:'Fotokopi A4',quantity:3,price:350}],discount:53,discountInput:{type:'percent',value:5},status:'Menunggu',payments:[]}
describe('Label diskon nota',()=>{
 it('persen tampil bersama nominal Rupiah yang sudah dibulatkan',()=>{
  const before=structuredClone(transaction),document=createReceiptDocument(transaction,demoSettings)
  expect(document.discountLabel).toBe('Diskon (5%)')
  expect(document.discount).toBe(53);expect(document.total).toBe(997)
  expect(transaction).toEqual(before)
 })
 it('nominal langsung nominal dan nota lama tidak ditebak sebagai persen',()=>{
  expect(discountLabel({type:'amount',value:53},53,1050)).toBe('Diskon')
  expect(discountLabel(undefined,53,1050)).toBe('Diskon')
  expect(savedDiscountInput(undefined,53,1050)).toEqual({type:'amount',value:53})
 })
 it('metadata tidak cocok tidak mengubah jumlah uang atau menampilkan persen yang salah',()=>{
  expect(discountLabel({type:'percent',value:5},54,1050)).toBe('Diskon')
  expect(discountLabel({type:'percent',value:101},1061,1050)).toBe('Diskon')
  expect(discountLabel({type:'percent',value:Number.NaN},53,1050)).toBe('Diskon')
 })
 it('diskon item memakai persentase sendiri sebelum diskon nota dihitung',()=>{
  const source:Transaction={...transaction,items:[{...transaction.items[0]!,discount:105,discountInput:{type:'percent',value:10}}],discount:47}
  const document=createReceiptDocument(source,demoSettings)
  expect(document.rows[0]!.discountLabel).toBe('Diskon item (10%)')
  expect(document.rows[0]!.amount).toBe(945)
  expect(document.discountLabel).toBe('Diskon (5%)')
  expect(document.total).toBe(898)
 })
 it('jenis dan nilai masukan bertahan saat simpan dan muat ulang',()=>{
  const repository=new MockTransactionRepository()
  repository.save(transaction)
  const loaded=repository.list().find(item=>item.id===transaction.id)!
  expect(loaded.discountInput).toEqual({type:'percent',value:5})
  expect(savedDiscountInput(loaded.discountInput,loaded.discount,1050)).toEqual({type:'percent',value:5})
 })
 it('nol dan diskon penuh tetap menjaga aturan perhitungan existing',()=>{
  expect(discountLabel({type:'percent',value:100},1050,1050)).toBe('Diskon (100%)')
  expect(createReceiptDocument({...transaction,discount:1050,discountInput:{type:'percent',value:100}},demoSettings).total).toBe(0)
  expect(savedDiscountInput({type:'percent',value:0},0,1050)).toEqual({type:'percent',value:0})
 })
})
