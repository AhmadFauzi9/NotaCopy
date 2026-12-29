import {describe,it,expect} from 'vitest'
import {assignDraftReferences} from './draftReference'
import {MockTransactionRepository} from '../repositories/mock/MockTransactionRepository'
import {duplicateAsDraft} from './transactionEditing'
import {transactionLabel} from '../lib/format'
describe('Identitas draft',()=>{
 it('memberi nomor tetap yang berbeda untuk dua salinan dan tetap saat diedit',async()=>{
  const repo=new MockTransactionRepository(),source=repo.list().find(t=>!t.draft)!
  const a=(await repo.saveAndGet(duplicateAsDraft({...source,status:'Menunggu'}))).transaction
  const b=(await repo.saveAndGet(duplicateAsDraft({...source,status:'Menunggu'}))).transaction
  expect(a.draftNumber).toMatch(/^DRF-\d{6,}$/);expect(a.draftNumber).not.toBe(b.draftNumber)
  expect(a.status).toBe('Menunggu');expect(a.payments).toEqual([])
  const edited=(await repo.saveAndGet({...a,notes:'baru'})).transaction
  expect(edited.draftNumber).toBe(a.draftNumber);expect(transactionLabel(edited)).toBe(a.draftNumber)
  expect(transactionLabel({...edited,id:'NC-001',draft:false})).toBe('NC-001')
 })
 it('backfill dan konflik impor tidak mengganti nomor draft sekarang atau menggandakan',()=>{
  const source=new MockTransactionRepository().list()[0]!
  const rows=[{...source,id:'a',draft:true,draftNumber:'DRF-000005'},{...source,id:'b',draft:true,draftNumber:'DRF-000005'},{...source,id:'c',draft:true,draftNumber:undefined}]
  const result=assignDraftReferences(rows,9)
  expect(result.transactions.map(t=>t.draftNumber)).toEqual(['DRF-000005','DRF-000010','DRF-000011'])
  expect(assignDraftReferences(result.transactions,result.sequence)).toEqual(result)
  expect(rows[1].draftNumber).toBe('DRF-000005')
 })
 it.each(['Menunggu','Dalam proses','Selesai'] as const)('duplikat mempertahankan status %s tanpa pembayaran',status=>{
  const source=new MockTransactionRepository().list()[0]!
  expect(duplicateAsDraft({...source,status}).status).toBe(status)
 })
})
