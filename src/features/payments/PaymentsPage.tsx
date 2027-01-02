import {PageBackButton} from '../../components/ui/page-back-button'
import {PaymentDialog} from './PaymentDialog'
import {InvoiceDetailDialog} from '../invoice/InvoiceDetailDialog'
import {ModalBackdrop} from '../../components/ui/modal-backdrop'
import {paymentCancellationReasons} from '../../domain/transactionPolicy'
import {useBackLayer} from '../../components/ui/useBackLayer'
import { AppSelect } from '../../components/ui/app-select'
import type { ReactNode } from 'react'
import { useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowLeft, FileText, History, Search, Wallet, XCircle } from 'lucide-react'
import { MetricCard } from '../../components/ui/metric-card'
import { ActionMenu, type ActionMenuItem } from '../../components/ui/action-menu'
import { Pagination } from '../../components/ui/pagination'
import { paginateItems } from '../../lib/pagination'
import { Button } from '../../components/ui/button'
import { useDemo } from '../../state/demo-context'
import { debt, paid, paymentStatus, total } from '../../domain/calculations'
import { isFinancialTransaction } from '../../domain/transactionLifecycle'
import type { Payment, Transaction } from '../../domain/models'
import { rupiah } from '../../lib/format'
import { groupPaymentTransactions, type PaymentGroup } from './paymentGroups'
import { PaymentGroupDialog, type PaymentPanelMode } from './PaymentGroupDialog'
import {defaultReceivableFilters,selectReceivableTransactions,receivableScopeTotals} from './receivableView'

export function PaymentsPage({ afterHeading, transactionId, onClose, initialMode='history' }: {afterHeading?: ReactNode; transactionId?:string; onClose?:()=>void; initialMode?:'history'|'pay' } = {}) {
 const { transactions, customers, cancelPayment:commitCancellation, error, reportError } = useDemo()
 const location=useLocation()
 const requestedId=transactionId??(location.state as {transactionId?:string}|null)?.transactionId
 const groups=useMemo(()=>groupPaymentTransactions(transactions,customers,requestedId),[transactions,customers,requestedId])
 const [search,setSearch]=useState(requestedId??'')
 const [page,setPage]=useState(1)
 const visibleTransactions=useMemo(()=>selectReceivableTransactions(groups.flatMap(g=>g.transactions),customers,{...defaultReceivableFilters,search}),[groups,customers,search])
 const displayedGroups=useMemo(()=>groupPaymentTransactions(visibleTransactions,customers),[visibleTransactions,customers])
 const [panel,setPanel]=useState<{key:string;mode:PaymentPanelMode}|null>(()=>{
  const group=requestedId?groups.find(g=>g.transactions.some(t=>t.id===requestedId)):undefined
  return group&&initialMode!=='pay'?{key:group.key,mode:'history'}:null
 })
 const initialTarget=initialMode==='pay'?transactions.find(t=>t.id===requestedId&&isFinancialTransaction(t)&&debt(t)>0):undefined
 const [targetId,setTargetId]=useState<string|null>(initialTarget?.id??null)
 const [detailId,setDetailId]=useState<string|null>(null)
 const [cancelReason,setCancelReason]=useState('')
 const [cancelNote,setCancelNote]=useState('')
 const readOnly=!!onClose&&initialMode!=='pay'
 const [cancelIds,setCancelIds]=useState<{transactionId:string;paymentId:string}|null>(null)
 const [busy,setBusy]=useState(false)
 const saving=useRef(false)
 const target=transactions.find(t=>t.id===targetId)
 const closePayment=()=>{if(saving.current)return;setTargetId(null);if(initialMode==='pay')onClose?.()}
 // Detail dan PaymentDialog memiliki lapisan sendiri; induk tidak boleh melewati pengaman simpan.
 useBackLayer((!!panel||!!cancelIds)&&!targetId&&!detailId,()=>{if(saving.current)return;if(cancelIds)setCancelIds(null);else if(onClose)onClose();else setPanel(null)})
 const detail=transactions.find(t=>t.id===detailId)
 const cancelTransaction=transactions.find(t=>t.id===cancelIds?.transactionId)
 const cancelPaymentRecord=cancelTransaction?.payments.find(p=>p.id===cancelIds?.paymentId)
 const selectedGroup=(panel?.mode==='history'||panel?.mode==='cancel'||readOnly?groups:displayedGroups).find(g=>g.key===panel?.key)
 const query=search.trim().toLocaleLowerCase('id-ID')
 const filtered=displayedGroups
 const paged=paginateItems(filtered,page)
 const outstanding=groups.reduce((sum,g)=>sum+g.amount,0)
 const unpaidCount=groups.reduce((sum,g)=>sum+g.invoiceCount,0)
 const financialTransactions=transactions.filter(isFinancialTransaction)
 const receivedTotal=financialTransactions.reduce((sum,t)=>sum+paid(t),0)
 const paidCount=financialTransactions.filter(t=>paymentStatus(t)==='Lunas').length
 const openAdd=(t:Transaction)=>{if(!isFinancialTransaction(t)||debt(t)<=0)return;if(readOnly)return;setTargetId(t.id)}
 const openCancel=(t:Transaction,p:Payment)=>{if(readOnly)return;setCancelReason('');setCancelNote('');setCancelIds({transactionId:t.id,paymentId:p.id})}
 const openPanel=(g:PaymentGroup,mode:PaymentPanelMode)=>{
  const payable=g.transactions.filter(t=>isFinancialTransaction(t)&&debt(t)>0)
  const payments=g.transactions.flatMap(t=>t.payments.filter(p=>!p.cancelled).map(p=>({t,p})))
  if(mode==='detail'&&g.transactions.length===1){setDetailId(g.transactions[0]!.id);return}
  if(mode==='pay'&&payable.length===1){openAdd(payable[0]!);return}
  if(mode==='cancel'&&payments.length===1){openCancel(payments[0]!.t,payments[0]!.p);return}
  setPanel({key:g.key,mode})
 }
 const menuItems=(g:PaymentGroup):ActionMenuItem[]=>[
  {label:'Lihat detail',icon:<FileText size={16}/>,action:()=>openPanel(g,'detail')},
  ...(g.invoiceCount>1?[{label:'Catat pembayaran',icon:<Wallet size={16}/>,action:()=>openPanel(g,'pay')}]:[]),
  {label:'Riwayat pembayaran',icon:<History size={16}/>,action:()=>openPanel(g,'history')},
  ...(g.transactions.some(t=>t.payments.some(p=>!p.cancelled))?[{label:'Batalkan pembayaran',icon:<XCircle size={16}/>,action:()=>openPanel(g,'cancel'),danger:true,separator:true}]:[]),
 ]
 const cancelPayment=async()=>{
  if(readOnly||!cancelTransaction||!cancelPaymentRecord||saving.current||!cancelReason||(cancelReason==='Alasan lainnya'&&!cancelNote.trim()))return
  if(cancelPaymentRecord.cancelled){reportError('Pembayaran ini sudah dibatalkan.');return}
  saving.current=true;setBusy(true)
  try{
   const payment=cancelPaymentRecord
   const ok=await commitCancellation({transactionId:cancelTransaction.id,paymentId:payment.id,reason:cancelReason,note:cancelNote})
   if(ok)setCancelIds(null)
  }finally{saving.current=false;setBusy(false)}
 }
 const Container=onClose?'div':'main'
 return <Container className={onClose?undefined:'page-content payments-page'}>
  {!onClose&&<>
  <div className="page-heading"><div><div className="eyebrow">KEUANGAN TRANSAKSI</div><h1>Piutang</h1><p>Kelola tagihan dan pembayaran pelanggan.</p></div><PageBackButton/></div>
  {afterHeading}
  {error&&!target&&!cancelIds&&<p className="form-error" role="alert">{error}</p>}
  <div className="payments-summary"><MetricCard label="Total piutang" value={rupiah(outstanding)} icon="debt" tone="orange" caption="Sisa tagihan seluruh nota"/><MetricCard label="Nota belum lunas" value={unpaidCount} icon="receipt" tone="blue" caption="Menunggu pelunasan pelanggan"/><MetricCard label="Pembayaran diterima" value={rupiah(receivedTotal)} icon="payment" tone="green" caption="Total pembayaran masuk"/><MetricCard label="Nota lunas" value={paidCount} icon="check" tone="violet" caption="Tagihan sudah terbayar"/></div>
  <section className="panel payments-panel piutang-workspace" aria-label="Daftar piutang">
   <div className="piutang-controls"><div className="payments-search payments-recap-search"><div className="piutang-search-row"><label className="field"><span>Cari pelanggan / nota</span><div className="service-search-control"><Search size={17} aria-hidden="true"/><input aria-label="Cari pelanggan atau nomor nota" placeholder="Cari nama / nomor nota..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/></div></label><small className="piutang-result-count">{filtered.length} Pelanggan</small></div>
   </div>
   </div>
   {filtered.length?<div className="table-scroll"><table className="record-table receivables-table"><thead><tr><th>Pelanggan / nota</th><th>Nota belum lunas</th><th>Total nilai nota</th><th>Sudah dibayar</th><th>Sisa tagihan</th><th>Aksi</th></tr></thead><tbody>{paged.items.map((g,index)=>{const rowNumber=paged.startIndex+index+1,amounts=receivableScopeTotals(g.transactions),suffix=g.key.startsWith('nota:')&&g.transactions.length===1?` (${g.transactions[0]!.id})`:'',displayName=suffix&&g.name.endsWith(suffix)?g.name.slice(0,-suffix.length):g.name;return <tr className="receivable-card" key={g.key} data-receivable-key={g.key}>
    <td className="transaction-identity"><div className="receivable-identity-top"><span className="invoice-identity-heading"><span className="invoice-row-number" aria-label={`Urutan ${rowNumber}`}>#{rowNumber}</span><h3><span>{displayName}</span>{suffix&&<span className="receivable-note-number">{suffix}</span>}</h3></span><small className="receivable-desktop-sub">{g.transactions.length} nota sesuai filter<span className="receivable-unpaid-inline"> &middot; {g.invoiceCount} belum lunas</span></small><small className="receivable-mobile-sub">{g.transactions.length===1&&suffix?g.transactions[0]!.id:`${g.transactions.length} nota · ${g.invoiceCount} belum lunas`}</small></div><div className="receivable-mobile-amounts" aria-hidden="true"><span className="receivable-mobile-total">Total: <strong>{rupiah(amounts.total)}</strong></span><span className="receivable-mobile-paid">Dibayar: <strong>{rupiah(amounts.paid)}</strong></span></div></td>
    <td data-label="Nota belum lunas" className="receivable-unpaid-column">{g.invoiceCount} nota</td><td data-label="Total nilai nota" className="transaction-money receivable-total-column" data-receivable-total>{rupiah(amounts.total)}</td><td data-label="Sudah dibayar" className="transaction-money receivable-paid-column">{rupiah(amounts.paid)}</td><td data-label="Sisa tagihan" className="transaction-money" data-receivable-amount>{rupiah(g.amount)}</td>
    <td className="receivable-actions"><div className="receivable-action-row">{g.invoiceCount===1&&<Button intent="payment" emphasis="primary" className="receivable-pay-button" onClick={()=>openPanel(g,'pay')}><Wallet size={15}/>Bayar</Button>}{g.invoiceCount!==1&&<Button variant="outline" intent="information" aria-label="Lihat tagihan" className={g.invoiceCount===1?'receivable-view-desktop-only whitespace-nowrap':'whitespace-nowrap'} onClick={()=>setPanel({key:g.key,mode:'bills'})}><FileText size={15}/><span className="receivable-view-full">Tagihan</span><span className="receivable-view-short" aria-hidden="true">Tagihan</span></Button>}<ActionMenu label={'Tindakan piutang '+g.name} items={menuItems(g)}/></div><div className="receivable-mobile-remaining" aria-hidden="true"><span>Sisa tagihan:</span><strong>{rupiah(g.amount)}</strong></div></td>
   </tr>})}</tbody></table></div>:<div className="empty-state"><Wallet size={28} aria-hidden="true"/><h3>{query?'Rekap tidak ditemukan':'Tidak ada piutang'}</h3><p>{query?'Coba nama pelanggan atau nomor nota lain.':'Tagihan aktif pelanggan akan muncul di sini.'}</p></div>}
   {<Pagination page={paged.page} totalItems={filtered.length} onPageChange={setPage} itemLabel="pelanggan"/>}
  </section>
  </>}
  {selectedGroup&&panel&&!target&&!cancelIds&&!detail&&<PaymentGroupDialog group={selectedGroup} mode={panel.mode} billScope="unpaid" onClose={()=>{setPanel(null);onClose?.()}} onDetail={t=>setDetailId(t.id)} onAdd={openAdd} onCancel={openCancel} readOnly={readOnly}/>}
  {detail&&<InvoiceDetailDialog transactionId={detail.id} onClose={()=>setDetailId(null)}/>}
  {target&&<PaymentDialog key={target.id} transactionId={target.id} onClose={closePayment} onSaved={()=>{setTargetId(null);setPanel(p=>p?{...p,mode:'history'}:null);if(initialMode==='pay')onClose?.()}}/>}
  {cancelTransaction&&cancelPaymentRecord&&<ModalBackdrop className="preview-overlay" onDismiss={()=>{if(!saving.current)setCancelIds(null)}}><section className="w-full max-w-[420px] max-h-[90dvh] rounded-2xl bg-white shadow-2xl overflow-hidden flex flex-col" role="dialog" aria-modal="true" aria-label="Batalkan pembayaran">
   <header className="px-5 pt-4 pb-3 border-b border-slate-100 shrink-0">
    <div className="back-action-heading"><h2 className="text-lg font-bold text-[#1e3a5f]">Batalkan pembayaran?</h2><Button variant="outline" className="header-back-icon" aria-label="Kembali" title="Kembali" disabled={busy} onClick={()=>setCancelIds(null)}><ArrowLeft size={18}/></Button></div>
    <p className="mt-0.5 text-xs text-slate-500">{cancelTransaction.id} · {rupiah(cancelPaymentRecord.amount)} · {cancelPaymentRecord.method}</p>
   </header>
   <div className="p-5 overflow-y-auto grid gap-3 text-xs text-slate-600 leading-relaxed">
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 grid gap-2.5">
     <p className="text-xs font-medium text-slate-700">{cancelTransaction.customer} · {new Date(cancelPaymentRecord.date).toLocaleString('id-ID')}</p>
     <dl className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/80">
      <div><dt className="text-[11px] text-slate-500">Sisa saat ini</dt><dd className="mt-0.5 font-bold text-slate-900 tabular-nums">{rupiah(debt(cancelTransaction))}</dd></div>
      <div><dt className="text-[11px] text-slate-500">Setelah pembatalan</dt><dd className="mt-0.5 font-bold text-slate-900 tabular-nums">{rupiah(Math.max(0,total(cancelTransaction)-paid(cancelTransaction)+cancelPaymentRecord.amount))}</dd></div>
      <div className="col-span-2 pt-1"><dt className="inline text-[11px] text-slate-500">Status setelah pembatalan: </dt><dd className="inline font-semibold text-slate-800">{paymentStatus({...cancelTransaction,payments:cancelTransaction.payments.map(p=>p.id===cancelPaymentRecord.id?{...p,cancelled:true}:p)})}</dd></div>
     </dl>
    </div>
    <label className="field"><span>Alasan pembatalan (wajib)</span><AppSelect aria-label="Alasan pembatalan pembayaran" value={cancelReason} onChange={e=>setCancelReason(e.target.value)}><option value="">Pilih alasan</option>{paymentCancellationReasons.map(reason=><option key={reason}>{reason}</option>)}</AppSelect></label>
    <label className="field"><span>{cancelReason==='Alasan lainnya'?'Penjelasan (wajib)':'Catatan tambahan (opsional)'}</span><textarea rows={2} placeholder="Tambahkan catatan bila perlu" className="w-full min-h-[68px] rounded-[7px] border border-slate-200 px-3 py-2 text-sm resize-y" value={cancelNote} onChange={e=>setCancelNote(e.target.value)} maxLength={2000}/></label>
    <p className="rounded-lg border border-amber-200/80 bg-amber-50 px-3 py-2 text-xs text-amber-800 leading-relaxed">Pembayaran asli tetap tersimpan sebagai Dibatalkan. Tindakan ini tidak otomatis mengembalikan uang kepada pelanggan.</p>
    {error&&<p role="alert" className="form-error">{error}</p>}
   </div>
   <footer className="modal-action-grid modal-footer-actions px-5 py-3.5 border-t border-slate-100 bg-white grid grid-cols-2 gap-2 shrink-0">

    <Button disabled={busy||!cancelReason||(cancelReason==='Alasan lainnya'&&!cancelNote.trim())} onClick={()=>void cancelPayment()}>{busy?'Menyimpan...':'Konfirmasi'}</Button>
   </footer>
  </section></ModalBackdrop>}
 </Container>
}
