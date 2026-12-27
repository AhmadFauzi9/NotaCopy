import { Banknote, Eye, X, XCircle } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { StatusBadge } from '../../components/ui/status-badge'
import { debt, paid, paymentStatus, total } from '../../domain/calculations'
import { isFinancialTransaction } from '../../domain/transactionLifecycle'
import type { Payment, Transaction } from '../../domain/models'
import { rupiah } from '../../lib/format'
import type { PaymentGroup } from './paymentGroups'

export type PaymentPanelMode='detail'|'pay'|'history'|'cancel'
export function PaymentGroupDialog({group,mode,onClose,onDetail,onAdd,onCancel}:{group:PaymentGroup;mode:PaymentPanelMode;onClose:()=>void;onDetail:(t:Transaction)=>void;onAdd:(t:Transaction)=>void;onCancel:(t:Transaction,p:Payment)=>void}){
 const title=mode==='pay'?'Pilih nota untuk dibayar':mode==='cancel'?'Pilih pembayaran untuk dibatalkan':mode==='history'?'Riwayat pembayaran':'Detail piutang'
 const rows=group.transactions.filter(t=>mode==='pay'?isFinancialTransaction(t)&&debt(t)>0:mode==='cancel'?t.payments.some(p=>!p.cancelled):true)
 return <div className="preview-overlay"><section className="preview-paper payment-group-dialog" role="dialog" aria-modal="true" aria-label={title}>
  <header className="payment-dialog-heading"><div><h2>{title}</h2><p>{group.name}</p></div><button type="button" className="icon-button" aria-label="Tutup panel pembayaran" onClick={onClose}><X size={19}/></button></header>
  <div className="payment-group-notes">{rows.map(t=><article className="payment-note" key={t.id} data-payment-transaction-id={t.id}>
   <header><div><strong>{t.id}</strong><small>{new Date(t.date).toLocaleDateString('id-ID')}</small></div><div className="inline-actions">{t.status==='Dibatalkan'&&<StatusBadge label="Dibatalkan" kind="order"/>}<StatusBadge label={paymentStatus(t)} kind="payment"/></div></header>
   <dl className="payment-note-totals"><div><dt>Total</dt><dd>{rupiah(total(t))}</dd></div><div><dt>Dibayar</dt><dd>{rupiah(paid(t))}</dd></div><div><dt>Sisa</dt><dd>{rupiah(debt(t))}</dd></div></dl>
   {mode==='pay'?<Button onClick={()=>onAdd(t)}><Banknote size={16}/>Catat pembayaran</Button>:mode==='detail'?<Button variant="outline" onClick={()=>onDetail(t)}><Eye size={16}/>Lihat detail</Button>:<>
    {t.payments.filter(p=>mode!=='cancel'||!p.cancelled).map(p=><div key={p.id} className={`payment-history${p.cancelled?' is-cancelled':''}`}>
     <div className="payment-history-heading"><strong>{rupiah(p.amount)}</strong><span className={`badge ${p.cancelled?'red':'green'}`}>{p.cancelled?'Dibatalkan':p.method}</span></div>
     <small>{new Date(p.date).toLocaleDateString('id-ID')}{p.cancelled&&` · ${p.method}`}</small>
     {!p.cancelled&&<button type="button" aria-label={`Batalkan pembayaran ${rupiah(p.amount)} pada ${t.id}`} onClick={()=>onCancel(t,p)}><XCircle size={14}/>Batalkan</button>}
    </div>)}
    {!t.payments.length&&<p className="payments-muted">Belum ada pembayaran.</p>}
   </>}
  </article>)}</div>
  {!rows.length&&<p className="empty-state">Tidak ada nota atau pembayaran yang perlu diproses.</p>}
  <Button variant="outline" onClick={onClose}>Tutup</Button>
 </section></div>
}
