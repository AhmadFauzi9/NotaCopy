import {describe,expect,it} from 'vitest'
import {transactionSavedMessage} from './actionFeedback'
import {MockTransactionRepository} from '../repositories/mock/MockTransactionRepository'
describe('Pesan penyimpanan nota',()=>{
 it('membedakan draft, nota baru, perubahan, pelunasan, dan pembatalan pembayaran',()=>{
  const old=new MockTransactionRepository().list().find(item=>!item.draft)!
  expect(transactionSavedMessage(undefined,{...old,draft:true})).toBe('Draft nota berhasil disimpan.')
  expect(transactionSavedMessage(undefined,old)).toBe('Nota berhasil disimpan.')
  expect(transactionSavedMessage(old,{...old,notes:'baru'})).toBe('Perubahan nota berhasil disimpan.')
  const payment={id:'new-payment',amount:100,method:'Tunai' as const,date:new Date().toISOString()}
  expect(transactionSavedMessage(old,{...old,payments:[...old.payments,payment]})).toBe('Nota dan pembayaran berhasil disimpan.')
  expect(transactionSavedMessage(old,{...old,payments:[...old.payments,{...payment,cancelled:true}]})).toBe('Pembayaran berhasil dibatalkan.')
 })
})
