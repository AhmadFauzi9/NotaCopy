import type { Customer, Transaction } from '../../domain/models'
import type { TransactionRepository } from '../TransactionRepository'
import { createDemo } from './data'
export class MockTransactionRepository implements TransactionRepository {
  private transactions = createDemo()
  private readonly customerList: Customer[] = [
    { id: 'cus-school-demo', name: 'SD Contoh', kind: 'Sekolah', active: true },
    { id: 'cus-office-demo', name: 'Kantor Contoh', kind: 'Kantor', active: true },
    { id: 'cus-inst-demo', name: 'Instansi Contoh', kind: 'Instansi', active: true },
  ]
  list() { return structuredClone(this.transactions) }
  save(transaction: Transaction) {
    const existing = this.transactions.find(item => item.id === transaction.id)
    if (this.purged.has(transaction.id) || transaction.deletedAt || existing?.deletedAt) throw new Error('Transaksi terhapus tidak dapat diubah.')
    const index = this.transactions.findIndex(item => item.id === transaction.id)
    this.transactions = index < 0 ? [structuredClone(transaction), ...this.transactions] : this.transactions.map(item => item.id === transaction.id ? structuredClone(transaction) : item)
    return this.list()
  }
  async saveAndGet(transaction: Transaction) {
    const transactions = this.save(transaction)
    const saved = transactions.find(item => item.id === transaction.id)
    if (!saved) throw new Error('Nota yang disimpan tidak ditemukan.')
    return { transaction: structuredClone(saved), transactions }
  }
  removeDraft(id: string) {
    this.transactions = this.transactions.filter(item => item.id !== id || !item.draft)
    return this.list()
  }
  private purged = new Set<string>()
  moveToTrash(id: string, reason?: string) {
    const current = this.transactions.find(t => t.id === id)
    if (!current) throw new Error('Transaksi tidak ditemukan.')
    this.transactions = this.transactions.map(t => t.id === id ? moveToTrash(current, reason) : t)
    return this.list()
  }
  restoreFromTrash(id: string) {
    const current = this.transactions.find(t => t.id === id)
    if (!current) throw new Error('Transaksi tidak ditemukan.')
    this.transactions = this.transactions.map(t => t.id === id ? restoreFromTrash(current) : t)
    return this.list()
  }
  purgeFromTrash(id: string, confirmation: string) {
    const current = this.transactions.find(t => t.id === id)
    if (!current || !isTrashed(current)) throw new Error('Transaksi harus berada di Tempat Sampah.')
    assertCanTrash(current)
    if (confirmation !== id) throw new Error('Nomor nota tidak cocok.')
    this.purged.add(id)
    this.transactions = this.transactions.filter(t => t.id !== id)
    return this.list()
  }
  customers() { return structuredClone(this.customerList) }
  saveCustomer(customer: Customer) {
    const index = this.customerList.findIndex(item => item.id === customer.id)
    if (index < 0) this.customerList.push(structuredClone(customer))
    else this.customerList[index] = structuredClone(customer)
    return this.customers()
  }
  deactivateCustomer(id: string) {
    this.customerList.forEach(customer => { if (customer.id === id) customer.active = false })
    return this.customers()
  }
  reset() { this.transactions = createDemo(); return this.list() }
}
import { assertCanTrash, isTrashed, moveToTrash, restoreFromTrash } from '../../domain/transactionLifecycle'
