import {InvoiceDetailDialog} from '../invoice/InvoiceDetailDialog'
import {CancelTransactionDialog} from '../invoice/CancelTransactionDialog'
import { PaymentShortcut } from '../payments/PaymentShortcut'
import '../../styles/orders-status-tabs.css'
import { AppSelect } from '../../components/ui/app-select'
import { useMemo, useRef, useState } from 'react'
import { FileText,CircleCheck, CircleX, Clock3, Layers3, ListFilter, LoaderCircle, PackageCheck, Pin, PinOff, Search } from 'lucide-react'
import { Disclosure } from '../../components/ui/disclosure'
import { useDemo } from '../../state/demo-context'
import { Button } from '../../components/ui/button'
import { isTrashed } from '../../domain/transactionLifecycle'
import { Pagination } from '../../components/ui/pagination'
import { paginateItems } from '../../lib/pagination'
import { StatusBadge } from '../../components/ui/status-badge'
import { debt, paid, paymentStatus, total } from '../../domain/calculations'
import { rupiah } from '../../lib/format'
import type { OrderStatus, Transaction } from '../../domain/models'

const statuses: OrderStatus[] = ['Menunggu', 'Dalam proses', 'Selesai', 'Sudah diambil', 'Dibatalkan']
const statusFilters = [
  { label: 'Aktif', icon: Layers3 },
  { label: 'Semua', icon: ListFilter },
  { label: 'Menunggu', icon: Clock3 },
  { label: 'Dalam proses', icon: LoaderCircle },
  { label: 'Selesai', icon: CircleCheck },
  { label: 'Sudah diambil', icon: PackageCheck },
  { label: 'Dibatalkan', icon: CircleX },
]
type SortMode = 'newest' | 'oldest' | 'largest' | 'customer'

export function OrdersPage() {
  const { transactions, save } = useDemo()
  const [detailId,setDetailId]=useState<string|null>(null)
  const [cancelTarget,setCancelTarget]=useState<Transaction|null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Aktif')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [sort, setSort] = useState<SortMode>('newest')
  const [page, setPage] = useState(1)
  const pinSaving = useRef(false)
  const [pinSavingId, setPinSavingId] = useState('')
  const togglePin = async (transaction: Transaction) => {
    if (pinSaving.current) return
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
  const rows = useMemo(() => transactions.filter(t => {
    const text = `${t.id} ${t.customer ?? ''} ${t.items.map(item => item.itemName ?? item.name).join(' ')}`.toLowerCase()
    const payStatus = paymentStatus(t)
    return !t.draft && !isTrashed(t)
      && text.includes(query.toLowerCase())
      && (filter === 'Semua' || (filter === 'Aktif' ? ['Menunggu', 'Dalam proses', 'Selesai'].includes(t.status) : t.status === filter))
      && (paymentFilter === 'all' || payStatus === paymentFilter)
      && (!from || t.date.slice(0, 10) >= from)
      && (!to || t.date.slice(0, 10) <= to)
  }).sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    if (sort === 'oldest') return a.date.localeCompare(b.date)
    if (sort === 'largest') return total(b) - total(a)
    if (sort === 'customer') return (a.customer ?? '').localeCompare(b.customer ?? '')
    return b.date.localeCompare(a.date)
  }), [transactions, query, filter, paymentFilter, from, to, sort])
  const paged = paginateItems(rows, page)
  const transition = (t: Transaction, status: OrderStatus) => { if(status==='Dibatalkan'){setCancelTarget(t);return}const at=new Date().toISOString(); save({ ...t, status, ...(status==='Selesai'?{completedAt:at}:{}), ...(status==='Sudah diambil'?{collectedAt:at}:{}), ...(!['Selesai','Sudah diambil'].includes(status)?{completedAt:undefined,collectedAt:undefined}:{}), history: [...(t.history ?? []), { id: crypto.randomUUID(), date: new Date().toISOString(), type: 'status-pesanan', description: `Status pesanan: ${t.status} → ${status}`, before: t.status, after: status }] }) }
  const [now] = useState(() => Date.now())
  return <main className="page-content"><div className="page-heading"><div><div className="eyebrow">OPERASIONAL</div><h1>Pesanan Aktif</h1><p>Kelola pengerjaan; status bayar terpisah.</p></div></div>
    <div className="order-status-filters orders-reference-tabs" role="group" aria-label="Filter status pesanan">{statusFilters.map(({label,icon:Icon})=><button data-action="neutral" type="button" key={label} data-order-filter={label} aria-label={label} title={label} onClick={()=>{setFilter(label);setPage(1)}} aria-pressed={filter===label}><Icon size={16} aria-hidden="true"/><span>{label==='Menunggu'?'Tunggu':label==='Dalam proses'?'Proses':label==='Sudah diambil'?'Diambil':label==='Dibatalkan'?'Batal':label}</span></button>)}</div>
    <section className="panel orders-manager">
      <Disclosure className="advanced-filters" title="Cari dan filter pesanan"><div className="manager-filters">
        <label className="field"><span>Cari pesanan</span><span className="manager-search"><Search size={17}/><input aria-label="Cari nomor nota atau pelanggan" placeholder="Cari nomor nota atau pelanggan" value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}}/></span></label>
        <label className="field"><span>Status pembayaran</span><AppSelect value={paymentFilter} onChange={e=>{setPaymentFilter(e.target.value);setPage(1)}}><option value="all">Semua</option><option>Belum bayar</option><option>Bayar sebagian</option><option>Lunas</option></AppSelect></label>
        <label className="field"><span>Status pesanan</span><AppSelect value={filter} onChange={e=>{setFilter(e.target.value);setPage(1)}}><option value="Semua">Semua</option><option value="Aktif">Aktif</option>{['Menunggu','Dalam proses','Selesai','Sudah diambil','Dibatalkan'].map(s=><option key={s}>{s}</option>)}</AppSelect></label>
        <label className="field"><span>Dari tanggal</span><input type="date" value={from} onChange={e=>{setFrom(e.target.value);setPage(1)}}/></label>
        <label className="field"><span>Sampai tanggal</span><input type="date" value={to} onChange={e=>{setTo(e.target.value);setPage(1)}}/></label>
        <label className="field"><span>Urutkan</span><AppSelect value={sort} onChange={e=>{setSort(e.target.value as SortMode);setPage(1)}}><option value="newest">Terbaru</option><option value="oldest">Terlama</option><option value="largest">Nilai terbesar</option><option value="customer">Nama pelanggan</option></AppSelect></label>
      </div></Disclosure>
      <div className="table-scroll transaction-table-scroll"><table className="orders-table"><thead><tr><th>Nota / pelanggan</th><th>Tenggat / pengingat</th><th>Nilai pesanan</th><th>Status pembayaran</th><th>Status pesanan</th><th>Tindakan</th></tr></thead><tbody>{paged.items.map((t,index)=>{const rowNumber=paged.startIndex+index+1;const overdue=!!t.deadline && new Date(t.deadline).getTime()<now && !['Sudah diambil','Dibatalkan'].includes(t.status); const readyReminder=t.status==='Selesai' && now-new Date(t.completedAt??t.date).getTime()>86400000; const tTotal=total(t); const tPaid=paid(t); const tDebt=debt(t); const shortDate=new Intl.DateTimeFormat('id-ID',{dateStyle:'medium'}).format(new Date(t.date)); return <tr key={t.id} data-transaction-id={t.id} className={t.pinned ? 'is-pinned' : undefined} onClick={event=>{if(window.matchMedia('(max-width:767px)').matches&&!(event.target as Element).closest('button,a,input,select,textarea,[role=menu],.preview-overlay'))setDetailId(t.id)}}><td className="transaction-identity"><span className="invoice-identity-heading"><span className="invoice-row-number">#{rowNumber}</span><strong className="order-customer-desktop">{t.customer||'Pelanggan umum'}</strong><button type="button" className="order-customer-link" onClick={()=>setDetailId(t.id)}>{t.customer||'Pelanggan umum'}</button></span><span className="customer-name">{t.id} · {shortDate}</span></td><td data-label="Tenggat / pengingat">{t.deadline?new Date(t.deadline).toLocaleString('id-ID'): 'Tanpa tenggat'}{overdue&&<span className="badge orange">Terlambat</span>}{readyReminder&&<span className="badge orange">Belum diambil &gt;24 jam</span>}</td><td data-label="Nilai pesanan" className="transaction-money orders-col-total">{rupiah(tTotal)}</td><td className="orders-status-cell" data-label="Status pembayaran"><StatusBadge label={paymentStatus(t)} kind="payment"/></td><td className="orders-status-cell order-status-editor" data-label="Status pesanan"><AppSelect aria-label={`Status pesanan ${t.id}`} value={t.status} disabled={!!pinSavingId||t.status==='Dibatalkan'} onChange={e=>transition(t,e.target.value as OrderStatus)}>{statuses.map(s=><option key={s}>{s}</option>)}</AppSelect></td><td className="transaction-mobile-badges-cell" aria-hidden="true"><div className="flex flex-col items-start gap-1.5"><StatusBadge label={paymentStatus(t)} kind="payment" prefix="Bayar:"/><StatusBadge label={t.status} kind="order" prefix="Pesanan:"/></div></td><td className="transaction-mobile-summary-box" aria-hidden="true"><div className="transaction-mobile-total-card"><span>Total:</span><strong>{rupiah(tTotal)}</strong><small>Dibayar: {rupiah(tPaid)}</small><small className="is-debt">Sisa: {rupiah(tDebt)}</small></div></td><td className="transaction-actions" data-label="Tindakan"><div className="order-status-controls"><Button intent="information" className="order-detail-button" aria-label={`Detail nota ${t.id}`} onClick={()=>setDetailId(t.id)}><FileText size={16}/>Detail</Button><PaymentShortcut transactionId={t.id}/><AppSelect aria-label={`Status pesanan ${t.id}`} value={t.status} disabled={!!pinSavingId||t.status==='Dibatalkan'} onChange={e=>transition(t,e.target.value as OrderStatus)}>{statuses.map(s=><option key={s}>{s}</option>)}</AppSelect><Button type="button" variant="outline" className="order-pin-button" aria-pressed={!!t.pinned} aria-label={`${t.pinned ? 'Lepas pin' : 'Pin'} pesanan ${t.id}`} title={t.pinned ? 'Lepas prioritas pesanan' : 'Tampilkan pesanan di bagian atas'} disabled={!!pinSavingId} onClick={()=>void togglePin(t)}>{pinSavingId === t.id ? <LoaderCircle size={16} aria-hidden="true"/> : t.pinned ? <PinOff size={16} aria-hidden="true"/> : <Pin size={16} aria-hidden="true"/>}</Button></div></td></tr>})}</tbody></table></div>{!rows.length&&<div className="empty-state"><h3>Belum ada pesanan</h3><p>Transaksi yang disimpan akan tampil di sini.</p></div>}<Pagination page={paged.page} totalItems={rows.length} onPageChange={setPage} itemLabel="pesanan"/></section>
  {detailId&&<InvoiceDetailDialog transactionId={detailId} onClose={()=>setDetailId(null)}/>}
  {cancelTarget&&<CancelTransactionDialog transaction={cancelTarget} onClose={()=>setCancelTarget(null)}/>}</main>
}




