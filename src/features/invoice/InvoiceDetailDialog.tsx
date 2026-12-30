import {FileText,History,X} from 'lucide-react'
import {Button} from '../../components/ui/button'
import {Disclosure} from '../../components/ui/disclosure'
import {ModalBackdrop} from '../../components/ui/modal-backdrop'
import {useBackLayer} from '../../components/ui/useBackLayer'
import {StatusBadge} from '../../components/ui/status-badge'
import {debt,paid,paymentStatus,total} from '../../domain/calculations'
import {createReceiptDocument} from '../../domain/receiptDocument'
import {dateTime,rupiah,transactionLabel} from '../../lib/format'
import {useDemo} from '../../state/demo-context'
import {PaymentShortcut} from '../payments/PaymentShortcut'
import {ReceiptView} from '../receipt/ReceiptView'
import {ReceiptInternalPricing} from './ReceiptInternalPricing'

/** Detail bersifat informasi. Satu pengecualian: pembayaran melalui form bersama. */
export function InvoiceDetailDialog({transactionId,onClose}:{transactionId:string;onClose:()=>void}){
 const {transactions,settings}=useDemo(),transaction=transactions.find(t=>t.id===transactionId)
 useBackLayer(true,onClose)
 if(!transaction)return null
 return <ModalBackdrop className="preview-overlay" onDismiss={onClose}><section className="invoice-information-dialog" role="dialog" aria-modal="true" aria-label="Detail nota">
  <header><div><h2><FileText size={20}/>{transactionLabel(transaction)}</h2><p>{transaction.customer||'Pelanggan umum'} · {dateTime(transaction.date)}</p></div><Button intent="neutral" aria-label="Tutup detail" title="Tutup detail" onClick={onClose}><X size={18}/></Button></header>
  <div className="invoice-information-body">
   <div className="invoice-information-paper"><ReceiptView document={createReceiptDocument(transaction,settings)}/></div>
   <aside className="invoice-information-summary">
    <div className="inline-actions"><StatusBadge label={transaction.draft?'Draft':paymentStatus(transaction)} kind="payment"/><StatusBadge label={transaction.status} kind="order"/></div>
    <dl><div><dt>Total nota</dt><dd>{rupiah(total(transaction))}</dd></div><div><dt>Dibayar</dt><dd>{rupiah(paid(transaction))}</dd></div><div><dt>Sisa pembayaran</dt><dd>{rupiah(debt(transaction))}</dd></div></dl>
    <PaymentShortcut transactionId={transactionId}/>
    <ReceiptInternalPricing transaction={transaction}/>
    <Disclosure className="payment-history-readonly" title="Riwayat pembayaran">
     <div className="invoice-payment-history"><h3><History size={16}/>Pembayaran tercatat</h3>
      {transaction.payments.map(p=><article key={p.id}><strong>{rupiah(p.amount)} · {p.cancelled?'Dibatalkan':p.method}</strong><small>{dateTime(p.date)}{p.cancelled&&` · ${p.method}`}</small>{p.cancelled&&<p>{p.cancellationReason??'Alasan belum tercatat pada data lama.'}{p.cancellationNote&&` · ${p.cancellationNote}`}{p.cancelledAt&&` · ${dateTime(p.cancelledAt)}`}</p>}</article>)}
      {!transaction.payments.length&&<p>Belum ada pembayaran.</p>}
      <small>Koreksi pembayaran melalui Pembayaran & Piutang.</small>
     </div>
    </Disclosure>
    {!!transaction.history?.length&&<Disclosure title="Riwayat perubahan"><div className="invoice-payment-history">{transaction.history.map(event=><p key={event.id}>{dateTime(event.date)} · {event.description}</p>)}</div></Disclosure>}
   </aside>
  </div>
 </section></ModalBackdrop>
}
