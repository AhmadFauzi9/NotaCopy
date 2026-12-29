import { expect, it } from 'vitest'
import { MockTransactionRepository } from './MockTransactionRepository'
import type { Transaction } from '../../domain/models'
it('menyimpan nota dan draft dengan snapshot, tanpa mengubah transaksi lama', () => {
  const repository = new MockTransactionRepository()
  const before = repository.list()[0]!
  const transaction: Transaction = { id: 'NC-TEST-DRAFT', date: new Date().toISOString(), items: [{ id: 'i1', name: 'Fotokopi A3', quantity: 4, price: 600, paperSize: 'A3', discount: 0, calculation: { serviceId: 'copy', serviceName: 'Fotokopi A3', unit: 'lembar', quantity: 4, singleSidedSheets: 4, doubleSidedSheets: 0, tierMinimumQuantity: 1, automaticUnitPrice: 600, automaticDuplexUnitPrice: 900, unitPrice: 600, duplexUnitPrice: 900, pricingSource: 'tier', subtotal: 2400, discountAmount: 0 } }], discount: 0, status: 'Menunggu', payments: [], draft: true }
  repository.save(transaction)
  expect(repository.list().find(item => item.id === transaction.id)?.items[0]?.calculation?.tierMinimumQuantity).toBe(1)
  expect(repository.list().find(item => item.id === transaction.id)?.draft).toBe(true)
  expect(repository.list().find(item => item.id === before.id)).toEqual(before)
})
it('mengganti nota berdasarkan nomor yang sama dan mengembalikan clone', () => {
  const repository = new MockTransactionRepository()
  const item = repository.list()[0]!
  repository.save({ ...item, customer: 'Pelanggan revisi' })
  expect(repository.list().filter(entry => entry.id === item.id)).toHaveLength(1)
  expect(repository.list().find(entry => entry.id === item.id)?.customer).toBe('Pelanggan revisi')
})
it('hanya menghapus draft dan mempertahankan transaksi final', () => {
  const repository = new MockTransactionRepository()
  const final = repository.list()[0]!
  repository.save({ ...final, id: 'NC-DRAFT-REMOVE', draft: true,payments:[] })
  repository.removeDraft('NC-DRAFT-REMOVE')
  repository.removeDraft(final.id)
  expect(repository.list().find(item => item.id === 'NC-DRAFT-REMOVE')?.deletedAt).toBeTruthy()
  expect(repository.list().some(item => item.id === final.id)).toBe(true)
})
