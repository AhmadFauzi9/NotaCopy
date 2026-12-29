import {paymentCancellationReasons} from '../../domain/transactionPolicy'
import {useBackLayer} from '../../components/ui/useBackLayer'
import { AppSelect } from '../../components/ui/app-select'
import type { ReactNode } from 'react'
import { useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Banknote, Eye, History, Search, Users, Wallet, XCircle } from 'lucide-react'
import { MetricCard } from '../../components/ui/metric-card'
import { ActionMenu, type ActionMenuItem } from '../../components/ui/action-menu'
import { NumberInput } from '../../components/ui/number-input'
import { Pagination } from '../../components/ui/pagination'
import { paginateItems } from '../../lib/pagination'
import { Button } from '../../components/ui/button'
import { useDemo } from '../../state/demo-context'
import { debt, paid, paymentStatus, total } from '../../domain/calculations'
import { isFinancialTransaction } from '../../domain/transactionLifecycle'
import type { Payment, Transaction } from '../../domain/models'
import { rupiah } from '../../lib/format'
import { createReceiptDocument } from '../../domain/receiptDocument'
import { ReceiptView } from '../receipt/ReceiptView'
import { groupPaymentTransactions, type PaymentGroup } from './paymentGroups'
import { PaymentGroupDialog, type PaymentPanelMode } from './PaymentGroupDialog'

export function PaymentsPage({ afterHeading, transactionId, onClose, initialMode='history' }: { afterHeading?: ReactNode; transactionId?:string; onClose?:()=>void; initialMode?:'history'|'pay' } = {}) {
 const { transactions, customers, settings, addPayment:commitPayment, cancelPayment:commitCancellation, error, reportError } = useDemo()
 const location=useLocation()
 const requestedId=transactionId??(location.state as {transactionId?:string}|null)?.transactionId
 const groups=useMemo(()=>groupPaymentTransactions(transactions,customers,requestedId),[transactions,customers,requestedId])
 const [search,setSearch]=useState(requestedId??'')
 const [view,setView]=useState<'unpaid'|'all'>(requestedId?'all':'unpaid')
 const [page,setPage]=useState(1)
 const [panel,setPanel]=useState<{key:string;mode:PaymentPanelMode}|null>(()=>{
  const group=requestedId?groups.find(g=>g.transactions.some(t=>t.id===requestedId)):undefined
  return group?{key:group.key,mode:'history'}:null
 })
 const initialTarget=initialMode==='pay'?transactions.find(t=>t.id===requestedId&&isFinancialTransaction(t)&&debt(t)>0):undefined
 const [targetId,setTargetId]=useState<string|null>(initialTarget?.id??null)
 const [detailId,setDetailId]=useState<string|null>(null)
 const [amount,setAmount]=useState(initialTarget?String(debt(initialTarget)):'')
 const [paymentDate,setPaymentDate]=useState(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})
 const [paymentMode,setPaymentMode]=useState<'full'|'partial'>('full')
 const paymentRequestId=useRef(crypto.randomUUID())
 const [cancelReason,setCancelReason]=useState('')
 const [cancelNote,setCancelNote]=useState('')
 const readOnly=!!onClose
 const [method,setMethod]=useState<Payment['method']>('Tunai')
 const [cancelIds,setCancelIds]=useState<{transactionId:string;paymentId:string}|null>(null)
 const [busy,setBusy]=useState(false)
 const saving=useRef(false)
 const target=transactions.find(t=>t.id===targetId)
 useBackLayer(!!panel||!!targetId||!!detailId||!!cancelIds,()=>{if(cancelIds)setCancelIds(null);else if(targetId)setTargetId(null);else if(detailId)setDetailId(null);else if(onClose)onClose();else setPanel(null)})
 const detail=transactions.find(t=>t.id===detailId)
 const cancelTransaction=transactions.find(t=>t.id===cancelIds?.transactionId)
 const cancelPaymentRecord=cancelTransaction?.payments.find(p=>p.id===cancelIds?.paymentId)
 const selectedGroup=groups.find(g=>g.key===panel?.key)
 const query=search.trim().toLocaleLowerCase('id-ID')
 const filtered=groups.filter(g=>(view==='all'||g.amount>0)&&(!query||g.name.toLocaleLowerCase('id-ID').includes(query)||g.transactions.some(t=>(t.id+' '+(t.customer??'')).toLocaleLowerCase('id-ID').includes(query))))
 const paged=paginateItems(filtered,page)
 const outstanding=groups.reduce((sum,g)=>sum+g.amount,0)
 const unpaidCount=groups.reduce((sum,g)=>sum+g.invoiceCount,0)
 const financialTransactions=transactions.filter(isFinancialTransaction)
 const receivedTotal=financialTransactions.reduce((sum,t)=>sum+paid(t),0)
 const paidCount=financialTransactions.filter(t=>paymentStatus(t)==='Lunas').length
 const openAdd=(t:Transaction)=>{if(!isFinancialTransaction(t)||debt(t)<=0)return;if(readOnly)return;paymentRequestId.current=crypto.randomUUID();setPaymentMode('full');setTargetId(t.id);setAmount(String(debt(t)))}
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
  {label:'Lihat detail',icon:<Eye size={16}/>,action:()=>openPanel(g,'detail')},
  ...(g.invoiceCount>0?[{label:'Catat pembayaran',icon:<Banknote size={16}/>,action:()=>openPanel(g,'pay')}]:[]),
  {label:'Riwayat pembayaran',icon:<History size={16}/>,action:()=>openPanel(g,'history')},
  ...(g.transactions.some(t=>t.payments.some(p=>!p.cancelled))?[{label:'Batalkan pembayaran',icon:<XCircle size={16}/>,action:()=>openPanel(g,'cancel'),danger:true,separator:true}]:[]),
 ]
 const dateValue=new Date(paymentDate+'T12:00:00')
 const validPayment=!!target&&isFinancialTransaction(target)&&Number.isSafeInteger(Number(amount))&&Number(amount)>0&&Number(amount)<=debt(target)&&!Number.isNaN(dateValue.getTime())
 const addPayment=async()=>{
  if(readOnly||!target||!validPayment||saving.current)return
  saving.current=true;setBusy(true)
  try{
   const value=Number(amount)
   const payment:Payment={id:paymentRequestId.current,amount:value,date:dateValue.toISOString(),method}
   const ok=await commitPayment({transactionId:target.id,payment})
   if(ok){setTargetId(null);setAmount('');setPanel(p=>p?{...p,mode:'history'}:null)}
  }finally{saving.current=false;setBusy(false)}
 }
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
  <div className="page-heading"><div><div className="eyebrow">KEUANGAN TRANSAKSI</div><h1>Pembayaran &amp; Piutang</h1><p>Catat pembayaran dan pantau sisa tagihan pelanggan.</p></div></div>
  {afterHeading}
  {error&&!target&&!cancelIds&&<p className="form-error" role="alert">{error}</p>}
  <div className="payments-summary"><MetricCard label="Total piutang" value={rupiah(outstanding)} icon="debt" tone="orange" caption="Sisa tagihan seluruh nota"/><MetricCard label="Nota belum lunas" value={unpaidCount} icon="receipt" tone="blue" caption="Menunggu pelunasan pelanggan"/><MetricCard label="Pembayaran diterima" value={rupiah(receivedTotal)} icon="payment" tone="green" caption="Total pembayaran masuk"/><MetricCard label="Nota lunas" value={paidCount} icon="check" tone="violet" caption="Tagihan sudah terbayar"/></div>
  <section className="panel payments-panel" aria-labelledby="receivables-heading">
   <div className="panel-heading"><div><h2 id="receivables-heading"><Users size={18} aria-hidden="true"/>Rekap piutang</h2><p>Pilih Lihat tagihan untuk membuka nota dan pembayaran pelanggan.</p></div><span className="count-badge">{filtered.length} rekap</span></div>
   <div className="payments-search payments-recap-search"><label className="field"><span>Cari pelanggan atau nomor nota</span><div className="service-search-control"><Search size={17} aria-hidden="true"/><input placeholder="Nama pelanggan atau nomor nota" value={search} onChange={e=>setSearch(e.target.value)}/></div></label><label className="field"><span>Tampilkan</span><AppSelect aria-label="Tampilkan" value={view} onChange={e=>setView(e.target.value as typeof view)}><option value="unpaid">Belum lunas</option><option value="all">Semua nota dan riwayat</option></AppSelect></label></div>
   {filtered.length?<div className="table-scroll"><table className="record-table receivables-table"><thead><tr><th>Pelanggan / nota</th><th>Nota belum lunas</th><th>Sisa tagihan</th><th>Aksi</th></tr></thead><tbody>{paged.items.map(g=><tr className="receivable-card" key={g.key} data-receivable-key={g.key}>
    <td className="transaction-identity"><h3>{g.name}</h3><small>{g.transactions.length} nota dalam riwayat</small></td>
    <td data-label="Nota belum lunas">{g.invoiceCount} nota</td><td data-label="Sisa tagihan" className="transaction-money" data-receivable-amount>{rupiah(g.amount)}</td>
    <td className="receivable-actions"><Button variant="outline" className="whitespace-nowrap" onClick={()=>setPanel({key:g.key,mode:'bills'})}>Lihat tagihan</Button><ActionMenu label={'Tindakan piutang '+g.name} items={menuItems(g)}/></td>
   </tr>)}</tbody></table></div>:<div className="empty-state"><Wallet size={28} aria-hidden="true"/><h3>{query?'Rekap tidak ditemukan':view==='unpaid'?'Tidak ada piutang':'Belum ada nota'}</h3><p>{query?'Coba nama pelanggan atau nomor nota lain.':view==='unpaid'?'Pilih Semua nota dan riwayat untuk melihat pembayaran sebelumnya.':'Nota akan muncul setelah disimpan.'}</p></div>}
   <Pagination page={paged.page} totalItems={filtered.length} onPageChange={setPage} itemLabel="rekap"/>
  </section>
  </>}
  {selectedGroup&&panel&&!target&&!cancelIds&&!detail&&<PaymentGroupDialog group={selectedGroup} mode={panel.mode} onClose={()=>{setPanel(null);onClose?.()}} onDetail={t=>setDetailId(t.id)} onAdd={openAdd} onCancel={openCancel} readOnly={readOnly}/>}
  {detail&&<div className="preview-overlay"><section className="receipt-preview-modal" role="dialog" aria-modal="true" aria-label="Detail nota"><div className="receipt-preview-body"><ReceiptView document={createReceiptDocument(detail,settings)}/></div><div className="invoice-actions"><Button variant="outline" onClick={()=>setDetailId(null)}>Tutup detail</Button><Button variant="outline" onClick={()=>{setDetailId(null);const g=groups.find(g=>g.transactions.some(t=>t.id===detail.id));if(g)setPanel({key:g.key,mode:'history'})}}>Riwayat pembayaran</Button></div></section></div>}
  {target&&<div className="preview-overlay"><section className="w-full max-w-[420px] rounded-2xl bg-white shadow-2xl max-h-[90dvh] overflow-y-auto grid" role="dialog" aria-modal="true" aria-label="Catat pembayaran">
   <header className="px-5 pt-4 pb-3 border-b border-slate-100">
    <h2 className="text-lg font-bold text-[#1e3a5f]">Catat pembayaran</h2>
    <p className="mt-0.5 text-xs text-slate-500">{target.customer} / {target.id} · Sisa tagihan {rupiah(debt(target))}</p>
   </header>
   <div className="p-5 grid gap-3">
    <dl className="grid grid-cols-3 gap-2 text-xs"><div><dt>Total tagihan</dt><dd>{rupiah(total(target))}</dd></div><div><dt>Sudah dibayar</dt><dd>{rupiah(paid(target))}</dd></div><div><dt>Sisa tagihan</dt><dd>{rupiah(debt(target))}</dd></div></dl>
    <fieldset className="payment-choice"><legend>Pembayaran tambahan</legend><label><input type="radio" name="additional-mode" checked={paymentMode==='full'} onChange={()=>{setPaymentMode('full');setAmount(String(debt(target)))}}/>Lunasi</label><label><input type="radio" name="additional-mode" checked={paymentMode==='partial'} onChange={()=>{setPaymentMode('partial');setAmount('')}}/>Sebagian</label></fieldset>
    <label className="field"><span>Nominal pembayaran (Rp)</span><NumberInput aria-label="Nominal pembayaran" disabled={paymentMode==='full'} min="1" max={debt(target)} step="1" value={amount} onChange={e=>setAmount(e.target.value)}/></label>
    <div className="grid grid-cols-2 gap-2.5">
     <label className="field"><span>Tanggal</span><input type="date" value={paymentDate} onChange={e=>setPaymentDate(e.target.value)}/></label>
     <label className="field"><span>Metode</span><AppSelect value={method} onChange={e=>setMethod(e.target.value as Payment['method'])}><option>Tunai</option><option>Transfer</option></AppSelect></label>
    </div>
    <p>Sisa setelah pembayaran: {rupiah(Math.max(0,debt(target)-(Number(amount)||0)))}</p>{!validPayment&&<p role="alert" className="form-error text-xs">Isi nominal Rupiah positif, maksimal sisa tagihan.</p>}{error&&<p role="alert" className="form-error text-xs">{error}</p>}
   </div>
   <footer className="px-5 py-3.5 border-t border-slate-100 bg-white grid grid-cols-2 gap-2">
    <Button variant="outline" disabled={busy} onClick={()=>setTargetId(null)}>Batal</Button>
    <Button disabled={busy||!validPayment} onClick={()=>void addPayment()}>{busy?'Menyimpan...':'Simpan pembayaran'}</Button>
   </footer>
  </section></div>}
  {cancelTransaction&&cancelPaymentRecord&&<div className="preview-overlay"><section className="w-full max-w-[420px] max-h-[90dvh] rounded-2xl bg-white shadow-2xl overflow-hidden flex flex-col" role="dialog" aria-modal="true" aria-label="Batalkan pembayaran">
   <header className="px-5 pt-4 pb-3 border-b border-slate-100 shrink-0">
    <h2 className="text-lg font-bold text-[#1e3a5f]">Batalkan pembayaran?</h2>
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
   <footer className="px-5 py-3.5 border-t border-slate-100 bg-white grid grid-cols-2 gap-2 shrink-0">
    <Button variant="outline" disabled={busy} onClick={()=>setCancelIds(null)}>Kembali</Button>
    <Button disabled={busy||!cancelReason||(cancelReason==='Alasan lainnya'&&!cancelNote.trim())} onClick={()=>void cancelPayment()}>{busy?'Menyimpan...':'Konfirmasi'}</Button>
   </footer>
  </section></div>}
 </Container>
}
