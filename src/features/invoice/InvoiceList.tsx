import {InvoiceDetailDialog} from './InvoiceDetailDialog'
import {InvoicePrintDialog} from './InvoicePrintDialog'
import {invoiceActions} from './invoiceActions'
import {CancelTransactionDialog} from './CancelTransactionDialog'
import {TransactionLifecycleButton} from './TransactionLifecycleButton'
import {feedback} from '../../platform/feedback'
import {useBackLayer} from '../../components/ui/useBackLayer'
import { PaymentShortcut } from '../payments/PaymentShortcut'
import {duplicateAsDraft} from '../../domain/transactionEditing'
import { AppSelect } from '../../components/ui/app-select'
import type { ReactNode } from 'react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {FileText,Info,Pin,Printer,ReceiptText,Search} from 'lucide-react'
import { debt, paid, paymentStatus, total } from '../../domain/calculations'
import type { Transaction, TransactionHistoryEvent } from '../../domain/models'
import { rupiah, transactionLabel } from '../../lib/format'
import { useDemo } from '../../state/demo-context'
import { Pagination } from '../../components/ui/pagination'
import { paginateItems } from '../../lib/pagination'
import { Button } from '../../components/ui/button'
import { Disclosure } from '../../components/ui/disclosure'
import { StatusBadge } from '../../components/ui/status-badge'
import { isTrashed } from '../../domain/transactionLifecycle'
import { InvoiceActionMenu } from './InvoiceActionMenu'
import { createReceiptDocument } from '../../domain/receiptDocument'
import { isAndroidNative, saveReceiptPdf, shareReceiptPdf } from '../../platform/receiptActions'

type SortMode = 'newest' | 'oldest' | 'largest' | 'customer'
const event = (type: TransactionHistoryEvent['type'], description: string, before?: string, after?: string): TransactionHistoryEvent => ({ id: crypto.randomUUID(), type, description, date: new Date().toISOString(), ...(before ? { before } : {}), ...(after ? { after } : {}) })
export function InvoiceList({ initialFilter = 'all', afterHeading, onDuplicateCreated, highlightedId, embedded=false, suppliedTransactions, onPaymentHistory }: { embedded?:boolean; suppliedTransactions?:Transaction[]; onPaymentHistory?:(transaction:Transaction)=>void; initialFilter?: string; afterHeading?: ReactNode; onDuplicateCreated?:(id:string)=>void; highlightedId?:string }) {
  const { transactions, save, saveAndGet, settings, native } = useDemo()
  const navigate = useNavigate()
  const [recentCopy,setRecentCopy]=useState(highlightedId??'')
  const [search, setSearch] = useState('')
  const [paymentFilter, setPaymentFilter] = useState(initialFilter)
  const [orderFilter, setOrderFilter] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [sort, setSort] = useState<SortMode>('newest')
  const [page, setPage] = useState(1)
  const [selectedSnapshot, setSelected] = useState<Transaction | null>(null)
  const selected=selectedSnapshot?transactions.find(t=>t.id===selectedSnapshot.id)??selectedSnapshot:null
  const [printId,setPrintId]=useState<string|null>(null)
  const [confirmDelete, setConfirmDelete] = useState<Transaction | null>(null)
  const [pdfMessage, setPdfMessage] = useState('')
  useBackLayer(!!confirmDelete,()=>setConfirmDelete(null))
  const trashView = initialFilter === 'trash'
  const filtered = useMemo(() => (suppliedTransactions??transactions).filter(transaction => {
    const text = `${transaction.id} ${transactionLabel(transaction)} ${transaction.customer ?? ''} ${transaction.draftNumber??''} ${transaction.items.map(item=>item.itemName??item.name).join(' ')}`.toLowerCase()
    const status = transaction.draft ? 'Draft' : paymentStatus(transaction)
    return isTrashed(transaction) === (initialFilter === 'trash') && text.includes(search.toLowerCase())
      && (paymentFilter === 'trash' || paymentFilter === 'all' || (paymentFilter === 'unpaid' ? ['Belum bayar','Bayar sebagian'].includes(status) : status === paymentFilter))
      && (orderFilter === 'all' || transaction.status === orderFilter)
      && (!from || transaction.date.slice(0, 10) >= from)
      && (!to || transaction.date.slice(0, 10) <= to)
  }).sort((a, b) => {
    if(suppliedTransactions)return 0
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    if (sort === 'oldest') return a.date.localeCompare(b.date)
    if (sort === 'largest') return total(b) - total(a)
    if (sort === 'customer') return (a.customer ?? '').localeCompare(b.customer ?? '')
    return b.date.localeCompare(a.date)
  }), [transactions, suppliedTransactions, search, paymentFilter, orderFilter, from, to, sort, initialFilter])
  const paged = paginateItems(filtered, page)
  const record = (transaction: Transaction, type: TransactionHistoryEvent['type'], description: string, patch: Partial<Transaction>) => {
    save({ ...transaction, ...patch, history: [...(transaction.history ?? []), event(type, description)] })
  }
  const duplicate = async (transaction: Transaction) => {
    const copy=await saveAndGet(duplicateAsDraft(transaction))
    if(!copy)return
    setSearch('');setFrom('');setTo('');setOrderFilter('all');setPaymentFilter('Draft');setSort('newest');setRecentCopy(copy.id);onDuplicateCreated?.(copy.id)
    feedback.success(`${transactionLabel(copy)} berhasil disalin dari ${transactionLabel(transaction)}.`,'transaction-save')
    requestAnimationFrame(()=>document.querySelector<HTMLElement>(`tr[data-transaction-id="${copy.id}"]`)?.scrollIntoView({block:'center',behavior:'smooth'}))
  }

  return <div className={embedded?"receivable-invoices":"dashboard invoice-card-payments"}>
    {!embedded&&<div className="page-heading"><div><div className="eyebrow">ARSIP NOTA</div><h1>Daftar Transaksi</h1><p>Cari dan kelola nota pelanggan.</p></div><Button size="prominent" asChild><Link to="/buat-nota"><ReceiptText size={16}/>Buat Nota</Link></Button></div>}
    {afterHeading}
    {trashView && <div className="trash-view-notice" role="note"><Info size={18} aria-hidden="true"/><p>Nota di Tempat Sampah tidak masuk laporan atau piutang. Pulihkan nota untuk mengembalikannya. Nota yang dihapus permanen tidak dapat dipulihkan.</p></div>}
    <section className="panel transaction-manager">
      {!embedded&&<Disclosure className="advanced-filters" title="Cari dan filter nota"><div className="manager-filters">
        <label className="field"><span>Cari nota</span><span className="manager-search"><Search size={17}/><input aria-label="Cari nomor nota atau pelanggan" placeholder="Cari nomor nota atau pelanggan" value={search} onChange={e=>setSearch(e.target.value)}/></span></label>
        <label className="field"><span>Status pembayaran</span><AppSelect value={paymentFilter} onChange={e=>setPaymentFilter(e.target.value)}><option value="all">Semua</option>{trashView && <option value="trash">Di Tempat Sampah</option>}<option>Belum bayar</option><option>Bayar sebagian</option><option>Lunas</option><option>Draft</option></AppSelect></label>
        <label className="field"><span>Status pesanan</span><AppSelect value={orderFilter} onChange={e=>setOrderFilter(e.target.value)}><option value="all">Semua</option>{['Menunggu','Dalam proses','Selesai','Sudah diambil','Dibatalkan'].map(s=><option key={s}>{s}</option>)}</AppSelect></label>
        <label className="field"><span>Dari tanggal</span><input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label>
        <label className="field"><span>Sampai tanggal</span><input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label>
        <label className="field"><span>Urutkan</span><AppSelect value={sort} onChange={e=>setSort(e.target.value as SortMode)}><option value="newest">Terbaru</option><option value="oldest">Terlama</option><option value="largest">Nilai terbesar</option><option value="customer">Nama pelanggan</option></AppSelect></label>
      </div></Disclosure>}
      {filtered.length ? <div className="table-scroll transaction-table-scroll"><table className="transaction-table"><thead><tr><th>Nota / pelanggan</th><th>Tanggal</th><th>Total</th><th>Dibayar</th><th>Sisa</th><th>Status bayar</th><th>Status pesanan</th><th>Aksi</th></tr></thead><tbody>{paged.items.map((t,index) => {
        const rowNumber = paged.startIndex + index + 1
        const tTotal = total(t)
        const tPaid = paid(t)
        const tDebt = debt(t)
        const shortDate = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(t.date))
        return <tr key={t.id} data-transaction-id={t.id} className={`transaction-row ${t.pinned ? 'is-pinned' : ''} ${recentCopy===t.id?'is-recent-copy':''}`}  tabIndex={0} onKeyDown={e=>{if(e.target===e.currentTarget && (e.key==='Enter'||e.key===' ')){e.preventDefault();setSelected(t)}}} onClick={e=>{if(!(e.target as Element).closest('button,a,input,select,textarea,.preview-overlay,[role=menu]'))setSelected(t)}}>
        <td className="transaction-identity"><span className="invoice-identity-heading"><span className="invoice-row-number" aria-label={`Urutan ${rowNumber}`}>#{rowNumber}</span><button data-action="neutral" className="invoice-link" data-transaction-id={t.id} onClick={() => setSelected(t)}>{t.customer || 'Pelanggan umum'}</button>{t.draft && <span className="badge orange invoice-desktop-draft">Draft</span>}</span><span className="customer-name inline-flex items-center gap-1.5 flex-wrap">{transactionLabel(t)}{recentCopy===t.id&&<span className="badge blue recent-copy-badge">Baru disalin</span>}</span>{t.deletedAt && <small>Dihapus {new Date(t.deletedAt).toLocaleString('id-ID')}</small>}</td>
        <td data-label="Tgl Nota">{shortDate}</td>
        <td className="transaction-money transaction-col-total" data-label="Total">{rupiah(tTotal)}</td>
        <td className={`transaction-money ${tPaid === 0 ? 'is-zero' : ''}`} data-label="Dibayar">{rupiah(tPaid)}</td>
        <td className="transaction-money transaction-col-summary" data-label="Sisa"><span>{t.status==='Dibatalkan'?'—':rupiah(tDebt)}</span></td>
        <td className="transaction-status-cell" data-label="Status bayar"><StatusBadge label={t.draft ? 'Draft' : paymentStatus(t)} kind="payment"/></td>
        <td className="transaction-status-cell" data-label="Status pesanan"><StatusBadge label={t.status} kind="order"/></td>
        <td className="transaction-mobile-badges-cell" aria-hidden="true"><div className="flex flex-col items-start gap-1.5">{isTrashed(t)?<StatusBadge label="Dihapus" kind="order" prefix="Pesanan:"/>:t.draft?<StatusBadge label="Draft" kind="payment" prefix="Pesanan:"/>:<StatusBadge label={paymentStatus(t)} kind="payment" prefix="Bayar:"/>}<StatusBadge label={t.status} kind="order" prefix="Pesanan:"/></div></td>
        <td className="transaction-mobile-summary-box"><div className="transaction-mobile-total-card"><span>{embedded?'Sisa:':'Total:'}</span><strong className={embedded?'receivable-note-debt':undefined}>{embedded?(t.status==='Dibatalkan'?'\u2014':rupiah(tDebt)):rupiah(tTotal)}</strong><small>Dibayar: {rupiah(tPaid)}</small>{embedded?<small>Total: {rupiah(tTotal)}</small>:<small className="is-debt">Sisa: {t.status==='Dibatalkan'?'\u2014':rupiah(tDebt)}</small>}</div></td>
        <td className="transaction-actions"><div className="transaction-direct-actions inline-flex items-center gap-1">{t.pinned && <Pin size={15} className="text-amber-500 shrink-0" aria-label="Dipin"/>}{!embedded&&<Button intent="information" aria-label={`Detail nota ${t.id}`} onClick={()=>setSelected(t)}><FileText size={16}/>Detail</Button>}<PaymentShortcut showCancelled showSettled showDraft showDeleted label="Bayar" transactionId={t.id}/>{invoiceActions(t).directPrint&&<Button intent="document" aria-label={`Cetak nota ${t.id}`} onClick={()=>setPrintId(t.id)}><Printer size={16}/>Cetak</Button>}<InvoiceActionMenu cardPaymentActions mobileDirectActions={embedded} paymentHistory={onPaymentHistory?()=>onPaymentHistory(t):undefined} transaction={t} detail={() => setSelected(t)} edit={() => navigate('/buat-nota',{state:{transaction:t}})} print={() => setPrintId(t.id)} pdf={()=>void saveReceiptPdf(createReceiptDocument(t,settings),native).then(setPdfMessage).catch(failure=>setPdfMessage(String(failure)))} share={isAndroidNative(native)?()=>void shareReceiptPdf(createReceiptDocument(t,settings),native).then(setPdfMessage).catch(failure=>setPdfMessage(String(failure))):undefined} pin={() => record(t,'dipin',t.pinned?'Pin dilepas':'Transaksi dipin',{pinned:!t.pinned})} duplicate={() => duplicate(t)} cancel={() => setConfirmDelete(t)} deleteDraft={() => setConfirmDelete(t)}/></div></td>
      </tr>})}</tbody></table></div> : <div className="empty-state"><ReceiptText/><h3>Tidak ada transaksi yang cocok</h3><p>Ubah pencarian atau filter tanggal/status.</p></div>}
      <Pagination page={paged.page} totalItems={filtered.length} onPageChange={setPage} itemLabel="transaksi"/>
      <div className="manager-foot"><span>{filtered.length} transaksi</span><span>Nota final yang dibatalkan tetap tersimpan sebagai arsip.</span></div>
    </section>
    {selected&&<InvoiceDetailDialog transactionId={selected.id} onClose={()=>setSelected(null)}/>}
    {printId&&<InvoicePrintDialog transactionId={printId} onClose={()=>setPrintId(null)}/>}
    {pdfMessage&&<p role="status">{pdfMessage}</p>}
    {confirmDelete&&(confirmDelete.draft?<TransactionLifecycleButton transaction={confirmDelete} action="trash" dialogOnly onClose={()=>setConfirmDelete(null)}/>:<CancelTransactionDialog transaction={confirmDelete} onClose={()=>setConfirmDelete(null)}/>)}
  </div>
}


