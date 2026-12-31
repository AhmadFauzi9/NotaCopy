import {appendPayment,cancelPaymentRecord,assertTransactionUpdate,type AddPaymentRequest,type CancelPaymentRequest} from '../../domain/transactionPolicy'
import {allocateInvoiceNumber,invoiceNumberScope} from '../../domain/invoiceNumbering'
import type {AppPreferences} from '../../domain/models'
import {assignDraftReferences} from '../../domain/draftReference'
import type { Customer, Transaction } from '../../domain/models'
import type { TransactionRepository } from '../TransactionRepository'
import { createDemo } from './data'
export class MockTransactionRepository implements TransactionRepository {
  private transactions = createDemo()
  private issuedNumbers=new Set(this.transactions.filter(item=>!item.draft).map(item=>item.id))
  private invoiceRequests=new Map<string,string>()
  private numberSequences=new Map<string,number>()
  private readonly numbering?:()=>AppPreferences
  private readonly clock:()=>Date
  constructor(numbering?:()=>AppPreferences,clock:()=>Date=()=>new Date()){this.numbering=numbering;this.clock=clock}

  private readonly customerList: Customer[] = [
    {id:'cus-budi-demo',name:'Budi Santoso (demo)',kind:'Pelanggan',active:true},
    { id: 'cus-school-demo', name: 'SD Contoh', kind: 'Sekolah', active: true },
    { id: 'cus-office-demo', name: 'Kantor Contoh', kind: 'Kantor', active: true },
    { id: 'cus-inst-demo', name: 'Instansi Contoh', kind: 'Instansi', active: true },
  ]
  private draftSequence=0
  list() { const assigned=assignDraftReferences(this.transactions,this.draftSequence);this.transactions=assigned.transactions;this.draftSequence=assigned.sequence;return structuredClone(this.transactions) }
  save(transaction: Transaction) {
    const requestId=transaction.id
    transaction={...transaction,id:this.invoiceRequests.get(requestId)??requestId}
    const existing = this.transactions.find(item => item.id === transaction.id)
    if (this.purged.has(transaction.id) || transaction.deletedAt || existing?.deletedAt) throw new Error('Transaksi terhapus tidak dapat diubah.')
    assertTransactionUpdate(existing,transaction)
    transaction={...transaction,draftNumber:existing?.draftNumber}
    if(!transaction.draft&&(!existing||existing.draft)&&this.numbering){
      const prefs=this.numbering(),date=this.clock(),method=prefs.invoiceResetMethod??'continuous'
      const scope=invoiceNumberScope(prefs.invoicePrefix,method,date)
      const next=allocateInvoiceNumber(prefs.invoicePrefix,method,date,this.issuedNumbers,this.numberSequences.get(scope.key))
      transaction={...transaction,id:next.number};this.numberSequences.set(next.key,next.next);this.issuedNumbers.add(next.number);this.invoiceRequests.set(requestId,next.number)
    }
    const index = this.transactions.findIndex(item => item.id === (existing?.id??transaction.id))
    this.transactions = index < 0 ? [structuredClone(transaction), ...this.transactions] : this.transactions.map((item,itemIndex) => itemIndex === index ? structuredClone(transaction) : item)
    return this.list()
  }
  async saveAndGet(transaction: Transaction) {
    const transactions = this.save(transaction)
    const saved = transactions.find(item => item.id === (this.invoiceRequests.get(transaction.id)??transaction.id))
    if (!saved) throw new Error('Nota yang disimpan tidak ditemukan.')
    return { transaction: structuredClone(saved), transactions }
  }
  private paymentChange(id:string,operation:(t:Transaction)=>Transaction){const current=this.transactions.find(t=>t.id===id);if(!current)throw Error('Nota tidak ditemukan.');const next=operation(structuredClone(current));assertTransactionUpdate(current,next,true);this.transactions=this.transactions.map(t=>t.id===id?next:t);return this.list()}
  addPayment(request:AddPaymentRequest){return this.paymentChange(request.transactionId,t=>appendPayment(t,request))}
  cancelPayment(request:CancelPaymentRequest){return this.paymentChange(request.transactionId,t=>cancelPaymentRecord(t,request))}
  removeDraft(id: string) {const current=this.transactions.find(t=>t.id===id);if(!current?.draft)return this.list();return this.moveToTrash(id)}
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
    assertCanPurge(current)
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
import { assertCanPurge, isTrashed, moveToTrash, restoreFromTrash } from '../../domain/transactionLifecycle'
