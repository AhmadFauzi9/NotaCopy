import type {Transaction} from '../../domain/models'
import {InvoiceDetailDialog} from '../invoice/InvoiceDetailDialog'
export function TransactionDetail({transaction,close}:{transaction:Transaction|null;close:()=>void}){return transaction?<InvoiceDetailDialog transactionId={transaction.id} onClose={close}/>:null}
