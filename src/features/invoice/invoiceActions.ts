import type {Transaction} from '../../domain/models'
import {debt} from '../../domain/calculations'
import {isFinancialTransaction,canPurgeTransaction,hasActivePayments} from '../../domain/transactionLifecycle'
import {canEditTransaction} from '../../domain/transactionPolicy'
export function invoiceActions(t:Transaction){
 const payable=isFinancialTransaction(t)&&debt(t)>0
 return{payable,edit:canEditTransaction(t),directPrint:isFinancialTransaction(t)&&debt(t)===0,menuPrint:!t.deletedAt&&!(isFinancialTransaction(t)&&debt(t)===0),document:!t.deletedAt,duplicate:!t.deletedAt,cancel:!t.deletedAt&&!t.draft&&t.status!=='Dibatalkan'&&!hasActivePayments(t),trash:!t.deletedAt&&!hasActivePayments(t),restore:!!t.deletedAt,purge:canPurgeTransaction(t)}
}
