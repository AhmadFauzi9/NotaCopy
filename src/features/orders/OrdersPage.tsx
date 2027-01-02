import {PageBackButton} from '../../components/ui/page-back-button'
import {InvoiceDetailDialog} from '../invoice/InvoiceDetailDialog'
import {CancelTransactionDialog} from '../invoice/CancelTransactionDialog'
import { PaymentDialog } from '../payments/PaymentDialog'
import { PaymentShortcut } from '../payments/PaymentShortcut'
import '../../styles/orders-status-tabs.css'
import {ActionMenu} from '../../components/ui/action-menu'
import {OrderStatusDialog} from './OrderStatusDialog'
import {changeOrderStatus,operationalOrderStatus,orderProgress,orderTabFromNavigation,selectOrders,type OperationalOrderStatus} from '../../domain/orderWorkflow'
import { isFinancialTransaction } from '../../domain/transactionLifecycle'
import {assertCanCancelTransaction} from '../../domain/transactionPolicy'
import {useLocation,useSearchParams} from 'react-router-dom'
import { useMemo, useRef, useState } from 'react'
import { FileText,CircleCheck, CircleX, ListFilter, LoaderCircle, PackageCheck, Pin, PinOff, Search, Pencil, Wallet } from 'lucide-react'

import { useDemo } from '../../state/demo-context'
import { Button } from '../../components/ui/button'

import { Pagination } from '../../components/ui/pagination'
import { paginateItems } from '../../lib/pagination'
import { StatusBadge } from '../../components/ui/status-badge'
import { debt, paid, paymentStatus, total } from '../../domain/calculations'
import { rupiah } from '../../lib/format'
import type { Transaction } from '../../domain/models'

const statusFilters = [
 {label:'Semua',icon:ListFilter},
 {label:'Dalam proses',icon:LoaderCircle},
 {label:'Selesai',icon:CircleCheck},
 {label:'Sudah diambil',icon:PackageCheck},
 {label:'Dibatalkan',icon:CircleX},
] as const
export function OrdersPage() {
  const { transactions, save, readTransaction, reportError } = useDemo()
  const [detailId,setDetailId]=useState<string|null>(null)
  const [cancelTarget,setCancelTarget]=useState<Transaction|null>(null)
  const [query, setQuery] = useState('')
  const [params,setParams]=useSearchParams(),location=useLocation()
  const filter=orderTabFromNavigation(params,location.state as {filter?:string;tab?:string;status?:string}|null)
  const [manualId,setManualId]=useState<string|null>(null)
  const [paymentId,setPaymentId]=useState<string|null>(null)
  const [statusBusy,setStatusBusy]=useState('')
  const statusLock=useRef(false)
  const [page, setPage] = useState(1)
  const pinSaving = useRef(false)
  const [pinSavingId, setPinSavingId] = useState('')
  const togglePin = async (transaction: Transaction) => {
    if (pinSaving.current||statusLock.current) return
    pinSaving.current = true
    setPinSavingId(transaction.id)
    try {
      await save({
        ...transaction,
        pinned: !transaction.pinned,
        history: [...(transaction.history ?? []), {
          id: crypto.randomUUID(), date: new Date().toISOString(), type: 'dipin',
          description: transaction.pinned ? 'Pin dilepas' : 'Pesanan diprioritaskan',
        }],
      })
    } finally {
      pinSaving.current = false
      setPinSavingId('')
    }
  }
  const rows=useMemo(()=>selectOrders(transactions,filter,query),[transactions,filter,query])
  const paged=paginateItems(rows,page)
  const transition=async(t:Transaction,status:Exclude<OperationalOrderStatus,'Dibatalkan'>,expected?:string)=>{
    if(statusLock.current||pinSaving.current)return false
    statusLock.current=true;setStatusBusy(t.id)
    try{
      const current=readTransaction?await readTransaction(t.id):transactions.find(item=>item.id===t.id)
      if(!current)throw new Error('Nota tidak ditemukan. Muat ulang daftar.')
      if(expected&&operationalOrderStatus(current.status)!==expected)throw new Error('Status pesanan telah berubah. Periksa keadaan terbaru.')
      const next=changeOrderStatus(current,status,new Date().toISOString(),crypto.randomUUID())
      if(next===current)return true
      const ok=await save(next)
      if(ok)setManualId(null)
      return ok
    }catch(error){reportError(String(error));return false}
    finally{statusLock.current=false;setStatusBusy('')}
  }
  const canCancel=(t:Transaction)=>{try{assertCanCancelTransaction(t,'Pemeriksaan kelayakan');return true}catch{return false}}
  const manual=transactions.find(t=>t.id===manualId)
  const [now] = useState(() => Date.now())
  return <main className="page-content"><div className="page-heading"><div><div className="eyebrow">OPERASIONAL</div><h1>Pesanan</h1><p>Kelola pengerjaan; status bayar terpisah.</p></div><PageBackButton/></div>
    <div className="order-status-filters orders-reference-tabs" role="group" aria-label="Filter status pesanan">{statusFilters.map(({label,icon:Icon})=><button data-action="neutral" type="button" key={label} data-order-filter={label} aria-label={label} title={label} onClick={()=>{setParams({tab:label==='Dalam proses'?'Proses':label==='Sudah diambil'?'Diambil':label==='Dibatalkan'?'Batal':label});setPage(1)}} aria-pressed={filter===label}><Icon size={16} aria-hidden="true"/><span>{label==='Dalam proses'?'Proses':label==='Sudah diambil'?'Diambil':label==='Dibatalkan'?'Batal':label}</span></button>)}</div>
    <section className="panel orders-manager">
      <div className="orders-search"><label className="field"><span className="sr-only">Cari nama atau nomor nota</span><span className="manager-search"><Search size={17} aria-hidden="true"/><input aria-label="Cari nama atau nomor nota" placeholder="Cari nama atau nomor nota..." value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}}/></span></label></div>
      <div className="table-scroll transaction-table-scroll"><table className="orders-table"><thead><tr><th>Nota / pelanggan</th><th>Tenggat / pengingat</th><th>Nilai pesanan</th><th>Status pembayaran</th><th>Status pesanan</th><th>Tindakan</th></tr></thead><tbody>{paged.items.map((t,index)=>{const rowNumber=paged.startIndex+index+1;const overdue=!!t.deadline && new Date(t.deadline).getTime()<now && !['Sudah diambil','Dibatalkan'].includes(t.status); const readyReminder=t.status==='Selesai' && now-new Date(t.completedAt??t.date).getTime()>86400000; const progress=orderProgress(t.status); const tTotal=total(t); const tPaid=paid(t); const tDebt=debt(t); const shortDate=new Intl.DateTimeFormat('id-ID',{dateStyle:'medium'}).format(new Date(t.date)); return <tr key={t.id} data-transaction-id={t.id} className={t.pinned ? 'is-pinned' : undefined} aria-busy={statusBusy===t.id||pinSavingId===t.id} tabIndex={0} onKeyDown={event=>{if(event.target===event.currentTarget&&(event.key==='Enter'||event.key===' ')){event.preventDefault();setDetailId(t.id)}}} onClick={event=>{if(window.matchMedia('(max-width:1023px)').matches&&!(event.target as Element).closest('button,a,input,select,textarea,[role=menu],.preview-overlay'))setDetailId(t.id)}}><td className="transaction-identity"><span className="invoice-identity-heading"><span className="invoice-row-number">#{rowNumber}</span><strong className="order-customer-desktop">{t.customer||'Pelanggan umum'}</strong><button type="button" className="order-customer-link" onClick={()=>setDetailId(t.id)}>{t.customer||'Pelanggan umum'}</button></span><span className="customer-name">{t.id} · {shortDate}</span></td><td data-label="Tenggat / pengingat">{t.deadline?new Date(t.deadline).toLocaleString('id-ID'): 'Tanpa tenggat'}{overdue&&<span className="badge orange">Terlambat</span>}{readyReminder&&<span className="badge orange">Belum diambil &gt;24 jam</span>}</td><td data-label="Nilai pesanan" className="transaction-money orders-col-total">{rupiah(tTotal)}</td><td className="orders-status-cell" data-label="Status pembayaran"><StatusBadge label={paymentStatus(t)} kind="payment"/></td><td className="orders-status-cell order-status-editor" data-label="Status pesanan"><StatusBadge label={operationalOrderStatus(t.status)} kind="order"/></td><td className="transaction-mobile-badges-cell" aria-hidden="true"><div className="flex flex-col items-start gap-1.5"><StatusBadge label={paymentStatus(t)} kind="payment" prefix="Bayar:"/><StatusBadge label={operationalOrderStatus(t.status)} kind="order" prefix="Pesanan:"/></div></td><td className="transaction-mobile-summary-box" aria-hidden="true"><div className="transaction-mobile-total-card"><span>Total:</span><strong>{rupiah(tTotal)}</strong><small>Dibayar: {rupiah(tPaid)}</small><small className="is-debt">Sisa: {rupiah(tDebt)}</small></div></td><td className="transaction-actions" data-label="Tindakan"><div className="order-status-controls"><Button intent="information" className="order-detail-button" aria-label={`Detail nota ${t.id}`} onClick={()=>setDetailId(t.id)}><FileText size={16}/>Detail</Button><PaymentShortcut showCancelled showSettled transactionId={t.id} label="Bayar" className="order-payment-button"/><span className="order-more"><ActionMenu label={`Tindakan pesanan ${t.id}`} menuClassName="orders-action-menu" items={[...(progress?[{label:progress.label,icon:<CircleCheck size={16}/>,intent:'save' as const,action:()=>void transition(t,progress.status,operationalOrderStatus(t.status))}]:[]),...(isFinancialTransaction(t)&&tDebt>0?[{label:tPaid>0?'Lunasi':'Bayar',icon:<Wallet size={16}/>,intent:'payment' as const,className:'orders-compact-payment',action:()=>setPaymentId(t.id)}]:[]),{label:'Detail nota',icon:<FileText size={16}/>,intent:'information' as const,className:'orders-compact-detail',action:()=>setDetailId(t.id)},...(t.status!=='Dibatalkan'?[{label:'Ubah status manual',icon:<Pencil size={16}/>,action:()=>setManualId(t.id)}]:[]),{label:t.pinned?'Lepas sematan':'Sematkan pesanan',icon:t.pinned?<PinOff size={16}/>:<Pin size={16}/>,action:()=>void togglePin(t)},...(canCancel(t)?[{label:'Batalkan nota',icon:<CircleX size={16}/>,action:()=>setCancelTarget(t),danger:true}]:[])]}/></span></div></td></tr>})}</tbody></table></div>{!rows.length&&<div className="empty-state"><h3>Belum ada pesanan</h3><p>Transaksi yang disimpan akan tampil di sini.</p></div>}<Pagination page={paged.page} totalItems={rows.length} onPageChange={setPage} itemLabel="pesanan"/></section>
  {manual&&<OrderStatusDialog key={manual.id} transaction={manual} busy={!!statusBusy} onClose={()=>setManualId(null)} onSave={status=>transition(manual,status)}/>}
  {paymentId&&<PaymentDialog transactionId={paymentId} onClose={()=>setPaymentId(null)}/>}
  {detailId&&<InvoiceDetailDialog transactionId={detailId} onClose={()=>setDetailId(null)}/>}
  {cancelTarget&&<CancelTransactionDialog transaction={cancelTarget} onClose={()=>setCancelTarget(null)}/>}</main>
}




