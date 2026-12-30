import type { Customer, Transaction } from '../../domain/models'
import { receivableIdentity, summarizeReceivables } from '../../domain/receivables'
import { isFinancialTransaction, isTrashed } from '../../domain/transactionLifecycle'
import { debt, total } from '../../domain/calculations'

export interface PaymentGroup {key:string;name:string;amount:number;invoiceCount:number;transactions:Transaction[]}
export function groupPaymentTransactions(transactions:Transaction[],customers:Customer[],transactionId?:string):PaymentGroup[]{
 const eligible=transactions.filter(t=>!t.draft&&!isTrashed(t)&&(!transactionId||t.id===transactionId))
 const summaries=new Map(summarizeReceivables(eligible,customers).map(row=>[row.key,row]))
 const groups=new Map<string,PaymentGroup>()
 for(const transaction of eligible){
  const {key,name}=receivableIdentity(transaction,customers)
  const summary=summaries.get(key)
  const group=groups.get(key)??{key,name,amount:summary?.amount??0,invoiceCount:summary?.invoiceCount??0,transactions:[]}
  group.transactions.push(transaction);groups.set(key,group)
 }
 return [...groups.values()].sort((a,b)=>b.amount-a.amount||a.name.localeCompare(b.name,'id'))
}

/** Nilai nota aktif pelanggan setelah diskon; pembayaran tidak mengurangi harga nota. */
export const paymentGroupTotal=(group:PaymentGroup)=>group.transactions.filter(isFinancialTransaction).reduce((sum,t)=>sum+total(t),0)

export type PaymentBillScope='unpaid'|'all'
/** Hanya anggota grup terpilih; riwayat lunas/batal tetap tersedia lewat scope all. */
export const paymentGroupBills=(group:PaymentGroup,scope:PaymentBillScope)=>group.transactions.filter(t=>!t.draft&&!isTrashed(t)&&(scope==='all'||(isFinancialTransaction(t)&&debt(t)>0)))
