import type {Customer,Transaction} from '../../domain/models'
import {debt,paid,total} from '../../domain/calculations'
import {isFinancialTransaction,isTrashed} from '../../domain/transactionLifecycle'
import {receivableIdentity} from '../../domain/receivables'
export type ReceivableGrouping='customer'|'invoice'
export interface ReceivableFilters {search:string;view:'unpaid'|'all';order:string;from:string;to:string;sort:'debt'|'newest'|'oldest'|'customer'}
export const defaultReceivableFilters:ReceivableFilters={search:'',view:'unpaid',order:'all',from:'',to:'',sort:'debt'}
export function selectReceivableTransactions(transactions:Transaction[],customers:Customer[],filters:ReceivableFilters):Transaction[]{
 const query=filters.search.trim().toLocaleLowerCase('id-ID')
 return transactions.filter(t=>!t.draft&&!isTrashed(t)
  &&(filters.view==='all'||(isFinancialTransaction(t)&&debt(t)>0))
  &&(!query||`${t.id} ${t.customer??''} ${receivableIdentity(t,customers).name}`.toLocaleLowerCase('id-ID').includes(query))
  &&(filters.order==='all'||t.status===filters.order)
  &&(!filters.from||t.date.slice(0,10)>=filters.from)&&(!filters.to||t.date.slice(0,10)<=filters.to)
 ).sort((a,b)=>filters.sort==='debt'?debt(b)-debt(a)||b.date.localeCompare(a.date):filters.sort==='customer'?receivableIdentity(a,customers).name.localeCompare(receivableIdentity(b,customers).name,'id'):filters.sort==='oldest'?a.date.localeCompare(b.date):b.date.localeCompare(a.date))
}
/** Total/dibayar/sisa memakai cakupan nota aktif yang sama pada daftar terpilih. */
export function receivableScopeTotals(transactions:Transaction[]){
 const active=transactions.filter(isFinancialTransaction)
 return {total:active.reduce((n,t)=>n+total(t),0),paid:active.reduce((n,t)=>n+paid(t),0),remaining:active.reduce((n,t)=>n+debt(t),0)}
}
