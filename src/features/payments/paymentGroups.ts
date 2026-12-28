import type { Customer, Transaction } from '../../domain/models'
import { receivableIdentity, summarizeReceivables } from '../../domain/receivables'
import { isTrashed } from '../../domain/transactionLifecycle'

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
