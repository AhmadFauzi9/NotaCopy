import {describe,it,expect} from 'vitest'
import {allocateInvoiceNumber,invoiceNumberExample,invoiceNumberScope} from './invoiceNumbering'
import {MockTransactionRepository} from '../repositories/mock/MockTransactionRepository'
import {defaultSettings} from './defaultSettings'
import type {AppPreferences,Transaction} from './models'
const dec=new Date(2026,11,31,23,59),jan=new Date(2027,0,1,0,1)
const note=(id:string,draft=false):Transaction=>({id,date:dec.toISOString(),customer:'QA',items:[{id:'item-'+id,name:'Fotokopi',quantity:1,price:250}],discount:0,status:'Menunggu',payments:[],draft})
describe('Penomoran nota per periode lokal',()=>{
 it('contoh konsisten untuk berlanjut, harian, bulanan dan tahunan',()=>{
  expect(invoiceNumberExample('nc','continuous',dec)).toBe('NC-00000001')
  expect(invoiceNumberExample('NC','daily',dec)).toBe('NC-20261231-00000001')
  expect(invoiceNumberExample('NC','monthly',jan)).toBe('NC-202701-00000001')
  expect(invoiceNumberExample('NC','yearly',jan)).toBe('NC-2027-00000001')
  expect(invoiceNumberScope('NC','continuous',dec).key).toBe(invoiceNumberScope('QA','continuous',jan).key)
 })
 it('counter stale atau nomor pernah terbit tidak menyebabkan penggunaan ulang',()=>{
  const issued=new Set(['NC-202612-00000001','NC-202612-00000004'])
  expect(allocateInvoiceNumber('NC','monthly',dec,issued,1)).toMatchObject({number:'NC-202612-00000005',next:6})
  expect(allocateInvoiceNumber('NC','monthly',jan,issued,1).number).toBe('NC-202701-00000001')
  expect(()=>allocateInvoiceNumber('NC','continuous',dec,new Set(),Number.MAX_SAFE_INTEGER)).toThrow('batas maksimum')
 })
 it('repository browser memakai preferensi aktif, tidak mengubah nota lama dan tidak menggandakan request',async()=>{
  let prefs:AppPreferences={...defaultSettings.preferences,invoiceResetMethod:'monthly'};let now=dec
  const repository=new MockTransactionRepository(()=>prefs,()=>now),before=repository.list().filter(t=>!t.draft)
  const first=await repository.saveAndGet(note('r1'));expect(first.transaction.id).toBe('NC-202612-00000001')
  expect((await repository.saveAndGet(note('r1'))).transaction.id).toBe(first.transaction.id)
  now=jan;expect((await repository.saveAndGet(note('r2'))).transaction.id).toBe('NC-202701-00000001')
  now=dec;expect((await repository.saveAndGet(note('r3'))).transaction.id).toBe('NC-202612-00000002')
  prefs={...prefs,invoiceResetMethod:'continuous'}
  expect((await repository.saveAndGet(note('r4'))).transaction.id).toMatch(/^NC-\d{8}$/)
  for(const item of before)expect(repository.list().find(t=>t.id===item.id)).toEqual(item)
  expect(repository.list().filter(t=>t.id===first.transaction.id)).toHaveLength(1)
 })
 it('draft tidak mengambil nomor final; dilanjutkan menjadi satu nota dan DRF tetap',async()=>{
  const repository=new MockTransactionRepository(()=>({...defaultSettings.preferences,invoiceResetMethod:'yearly'}),()=>jan)
  const draft=(await repository.saveAndGet(note('draft-request',true))).transaction
  expect(draft.id).toBe('draft-request');expect(draft.draftNumber).toMatch(/^DRF-/)
  const saved=(await repository.saveAndGet({...draft,draft:false})).transaction
  expect(saved.id).toBe('NC-2027-00000001');expect(saved.draftNumber).toBe(draft.draftNumber)
  expect(repository.list().some(t=>t.id==='draft-request')).toBe(false)
  expect((await repository.saveAndGet({...draft,draft:false})).transaction.id).toBe(saved.id)
 })
})
