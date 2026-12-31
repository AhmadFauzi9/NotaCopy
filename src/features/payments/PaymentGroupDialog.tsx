import {ModalBackdrop} from '../../components/ui/modal-backdrop'
import { Wallet, FileText, X, XCircle } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { StatusBadge } from '../../components/ui/status-badge'
import { debt, paid, paymentStatus, total } from '../../domain/calculations'
import { isFinancialTransaction } from '../../domain/transactionLifecycle'
import type { Payment, Transaction } from '../../domain/models'
import { rupiah } from '../../lib/format'
import {paymentGroupBills,type PaymentGroup,type PaymentBillScope} from './paymentGroups'

export type PaymentPanelMode='detail'|'pay'|'history'|'cancel'|'bills'
export function PaymentGroupDialog({group,mode,onClose,onDetail,onAdd,onCancel,readOnly=false,billScope='unpaid'}:{billScope?:PaymentBillScope;readOnly?:boolean;group:PaymentGroup;mode:PaymentPanelMode;onClose:()=>void;onDetail:(t:Transaction)=>void;onAdd:(t:Transaction)=>void;onCancel:(t:Transaction,p:Payment)=>void}){
 const title=mode==='bills'?'Daftar tagihan pelanggan':mode==='pay'?'Pilih nota untuk dibayar':mode==='cancel'?'Pilih pembayaran untuk dibatalkan':mode==='history'?'Riwayat pembayaran':'Detail piutang'
 const rows=mode==='bills'?paymentGroupBills(group,billScope):group.transactions.filter(t=>mode==='pay'?isFinancialTransaction(t)&&debt(t)>0:mode==='cancel'?t.payments.some(p=>!p.cancelled):true)
 return (
  <ModalBackdrop className="preview-overlay" onDismiss={onClose}>
   <section className="w-full max-w-[440px] max-h-[90dvh] flex flex-col rounded-2xl bg-white shadow-2xl overflow-hidden" role="dialog" aria-modal="true" aria-label={title}>
    <header className="flex items-start justify-between gap-3 px-5 pt-4 pb-3 border-b border-slate-100 shrink-0">
     <div>
      <h2 className="text-lg font-bold text-[#1e3a5f]">{title}</h2>
      <p className="mt-0.5 text-xs text-slate-500">{group.name}</p>
      {mode==='bills'&&<p className="mt-1 text-xs text-slate-500">{billScope==='unpaid'?'Hanya nota pelanggan ini yang belum lunas.':'Semua nota dan riwayat pelanggan ini.'}</p>}
     </div>
     <button data-action="neutral" type="button" className="icon-button !w-8 !h-8 rounded-full text-slate-400 hover:text-slate-600 shrink-0" aria-label="Tutup panel pembayaran" onClick={onClose}><X size={18}/></button>
    </header>
    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 grid gap-2">
     {rows.map(t=>(
      <article className="rounded-xl border border-slate-200 bg-white p-2.5 grid gap-2" key={t.id} data-payment-transaction-id={t.id}>
       <header className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2 flex-wrap min-w-0">
         <strong className="text-sm font-bold text-[#1e3a5f]">{t.id}</strong>
         <small className="text-xs text-slate-500">{new Date(t.date).toLocaleDateString('id-ID')}</small>
        </div>
        <div className="inline-actions">{t.status==='Dibatalkan'&&<StatusBadge label="Dibatalkan" kind="order"/>}<StatusBadge label={paymentStatus(t)} kind="payment"/></div>
       </header>
       <dl className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs">
        <div><dt className="text-slate-500">Total</dt><dd className="font-bold text-slate-900 tabular-nums">{rupiah(total(t))}</dd></div>
        <div><dt className="text-slate-500">Dibayar</dt><dd className="font-bold text-slate-900 tabular-nums">{rupiah(paid(t))}</dd></div>
        <div><dt className="text-slate-500">Sisa</dt><dd className={`tabular-nums ${t.status!=='Dibatalkan'&&debt(t)>0?'font-extrabold text-orange-600 is-debt':'font-bold text-slate-900'}`}>{t.status==='Dibatalkan'?'—':rupiah(debt(t))}</dd></div>
       </dl>
       {mode==='bills'?<div className="payment-dialog-bill-actions flex flex-wrap gap-2">{!readOnly&&isFinancialTransaction(t)&&debt(t)>0&&<Button onClick={()=>onAdd(t)}><Wallet size={15}/>Bayar</Button>}<Button variant="outline" onClick={()=>onDetail(t)}><FileText size={15}/>Detail</Button></div>:mode==='pay'?<Button className="w-full" onClick={()=>onAdd(t)}><Wallet size={16}/>Catat pembayaran</Button>:mode==='detail'?<Button variant="outline" className="w-full" onClick={()=>onDetail(t)}><FileText size={16}/>Lihat detail</Button>:(
        <div className="grid gap-2">
         {t.payments.filter(p=>mode!=='cancel'||!p.cancelled).map(p=>(
          <div key={p.id} className={`rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2.5 flex items-center justify-between gap-3 ${p.cancelled?'opacity-70':''}`}>
           <div className="grid gap-1 min-w-0">
            <div className="flex items-center gap-2">
             <strong className="text-sm font-bold text-slate-900 tabular-nums">{rupiah(p.amount)}</strong>
             <span className={`badge ${p.cancelled?'red':'green'}`}>{p.cancelled?'Dibatalkan':p.method}</span>
            </div>
            <small className="text-xs text-slate-500">{new Date(p.date).toLocaleDateString('id-ID')}{p.cancelled&&` · ${p.method}`}</small>
            {p.cancelled&&<small className="text-xs">{p.cancellationReason??'Alasan tidak tercatat pada data lama.'}{p.cancellationNote&&': '+p.cancellationNote}{p.cancelledAt&&' / '+new Date(p.cancelledAt).toLocaleString('id-ID')}</small>}
           </div>
           {!readOnly&&!p.cancelled&&isFinancialTransaction(t)&&<button data-action="destructive" type="button" className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer" aria-label={`Batalkan pembayaran ${rupiah(p.amount)} pada ${t.id}`} onClick={()=>onCancel(t,p)}><XCircle size={14}/>Batalkan</button>}
          </div>
         ))}
         {!t.payments.length&&<p className="text-xs text-slate-500">Belum ada pembayaran.</p>}
        </div>
       )}
      </article>
     ))}
     {!rows.length&&<p className="empty-state">Tidak ada nota atau pembayaran yang perlu diproses.</p>}
    </div>
    <footer className="modal-action-grid modal-footer-actions px-4 py-3 border-t border-slate-100 bg-white shrink-0">
     <Button variant="outline" className="w-full" onClick={onClose}>Tutup</Button>
    </footer>
   </section>
  </ModalBackdrop>
 )
}
