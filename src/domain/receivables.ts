import type { Customer, Transaction } from './models'
import { debt } from './calculations'
export interface ReceivableSummary { key: string; name: string; invoiceCount: number; amount: number }
export function receivableIdentity(transaction:Transaction,customers:Customer[]){
 const customer=customers.find(entry=>entry.id===transaction.customerId)
 return {key:customer?.id??`nota:${transaction.id}`,name:customer?.name??`${transaction.customer||'Pelanggan umum'} (${transaction.id})`}
}
export function summarizeReceivables(transactions: Transaction[], customers: Customer[]): ReceivableSummary[] {
 const rows=new Map<string,ReceivableSummary>()
 for(const transaction of transactions){if(transaction.draft||transaction.status==='Dibatalkan')continue;const amount=debt(transaction);if(amount<=0)continue;const {key,name}=receivableIdentity(transaction,customers);const row=rows.get(key)??{key,name,invoiceCount:0,amount:0};row.invoiceCount++;row.amount+=amount;rows.set(key,row)}
 return [...rows.values()].sort((a,b)=>b.amount-a.amount)
}
