import {canEditTransaction} from '../../domain/transactionPolicy'
import {CancelTransactionDialog} from './CancelTransactionDialog'
import {TransactionLifecycleButton} from './TransactionLifecycleButton'
import {feedback} from '../../platform/feedback'
import {useBackLayer} from '../../components/ui/useBackLayer'
import { PaymentsPage } from '../payments/PaymentsPage'
import {duplicateAsDraft} from '../../domain/transactionEditing'
import { AppSelect } from '../../components/ui/app-select'
import type { ReactNode } from 'react'
import { printReceipt } from '../../platform/receiptPrint'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Download, Info, Pencil, Pin, Printer, ReceiptText, Search, X } from 'lucide-react'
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
import { ReceiptView } from '../receipt/ReceiptView'
import { isAndroidNative, saveReceiptPdf, shareReceiptPdf } from '../../platform/receiptActions'

type SortMode = 'newest' | 'oldest' | 'largest' | 'customer'
const event = (type: TransactionHistoryEvent['type'], description: string, before?: string, after?: string): TransactionHistoryEvent => ({ id: crypto.randomUUID(), type, description, date: new Date().toISOString(), ...(before ? { before } : {}), ...(after ? { after } : {}) })
function ReceiptInternalPricingList({ transaction }: { transaction: Transaction }) {
  const items = transaction.items.filter(item => item.calculation)
  if (!items.length) return null
  return <div className="grid gap-2">{items.map(item => {
    const snapshot = item.calculation
    if (!snapshot) return null
    return <article key={item.id ?? `${item.name}-${snapshot.serviceId}`} className="grid gap-0.5 text-xs text-slate-600">
      <strong className="text-slate-800">{item.name}</strong>
      <span>Tarif otomatis satu sisi {rupiah(snapshot.automaticUnitPrice)} · tarif aktual {rupiah(snapshot.unitPrice)}{snapshot.singleSidedOverride !== undefined ? ' · override aktif' : ''}</span>
      {(snapshot.automaticDuplexUnitPrice !== undefined || snapshot.duplexUnitPrice !== undefined) && <span>Tarif otomatis dua sisi {rupiah(snapshot.automaticDuplexUnitPrice ?? 0)} · tarif aktual {rupiah(snapshot.duplexUnitPrice ?? snapshot.automaticDuplexUnitPrice ?? 0)}{snapshot.doubleSidedOverride !== undefined ? ' · override aktif' : ''}</span>}
      {snapshot.tierMinimumQuantity !== null && <span>Harga grosir mulai {snapshot.tierMinimumQuantity} {snapshot.unit}</span>}
    </article>
  })}</div>
}
function ReceiptInternalPricing({ transaction }: { transaction: Transaction }) {
  const items = transaction.items.filter(item => item.calculation)
  if (!items.length) return null
  return <>
    <div className="md:hidden">
      <Disclosure className="receipt-internal-pricing !p-0" title="Rincian tarif internal">
        <div className="px-3 pb-3"><ReceiptInternalPricingList transaction={transaction}/></div>
      </Disclosure>
    </div>
    <section className="hidden md:grid gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
      <h3 className="text-xs font-semibold text-slate-700">Rincian tarif internal</h3>
      <ReceiptInternalPricingList transaction={transaction}/>
    </section>
  </>
}
export function InvoiceList({ initialFilter = 'all', afterHeading, onDuplicateCreated, highlightedId }: { initialFilter?: string; afterHeading?: ReactNode; onDuplicateCreated?:(id:string)=>void; highlightedId?:string }) {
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
  const [selected, setSelected] = useState<Transaction | null>(null)
  const [paymentHistoryOpen,setPaymentHistoryOpen]=useState(false)
  const [confirmDelete, setConfirmDelete] = useState<Transaction | null>(null)
  const [pdfMessage, setPdfMessage] = useState('')
  const printPending = useRef(false)
  useEffect(() => { if (printPending.current && selected) { printPending.current = false; printReceipt() } }, [selected])
  useBackLayer(!!selected&&!paymentHistoryOpen,()=>setSelected(null))
  useBackLayer(!!confirmDelete,()=>setConfirmDelete(null))
  const trashView = initialFilter === 'trash'
  const currentSelected=selected?transactions.find(t=>t.id===selected.id)??selected:null
  const selectedReceipt = currentSelected ? createReceiptDocument(currentSelected, settings) : null
  const filtered = useMemo(() => transactions.filter(transaction => {
    const text = `${transaction.id} ${transactionLabel(transaction)} ${transaction.customer ?? ''} ${transaction.draftNumber??''} ${transaction.items.map(item=>item.itemName??item.name).join(' ')}`.toLowerCase()
    const status = transaction.draft ? 'Draft' : paymentStatus(transaction)
    return isTrashed(transaction) === (initialFilter === 'trash') && text.includes(search.toLowerCase())
      && (paymentFilter === 'trash' || paymentFilter === 'all' || (paymentFilter === 'unpaid' ? ['Belum bayar','Bayar sebagian'].includes(status) : status === paymentFilter))
      && (orderFilter === 'all' || transaction.status === orderFilter)
      && (!from || transaction.date.slice(0, 10) >= from)
      && (!to || transaction.date.slice(0, 10) <= to)
  }).sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    if (sort === 'oldest') return a.date.localeCompare(b.date)
    if (sort === 'largest') return total(b) - total(a)
    if (sort === 'customer') return (a.customer ?? '').localeCompare(b.customer ?? '')
    return b.date.localeCompare(a.date)
  }), [transactions, search, paymentFilter, orderFilter, from, to, sort, initialFilter])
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

  return <div className="dashboard">
    <div className="page-heading"><div><div className="eyebrow">ARSIP NOTA</div><h1>Daftar Transaksi</h1><p>Cari dan kelola nota pelanggan.</p></div><Button size="prominent" asChild><Link to="/buat-nota"><ReceiptText size={16}/>Buat Nota</Link></Button></div>
    {afterHeading}
    {trashView && <div className="trash-view-notice" role="note"><Info size={18} aria-hidden="true"/><p>Nota di Tempat Sampah tidak masuk laporan atau piutang. Pulihkan nota untuk mengembalikannya. Nota yang dihapus permanen tidak dapat dipulihkan.</p></div>}
    <section className="panel transaction-manager">
      <Disclosure className="advanced-filters" title="Cari dan filter nota"><div className="manager-filters">
        <label className="field"><span>Cari nota</span><span className="manager-search"><Search size={17}/><input aria-label="Cari nomor nota atau pelanggan" placeholder="Cari nomor nota atau pelanggan" value={search} onChange={e=>setSearch(e.target.value)}/></span></label>
        <label className="field"><span>Status pembayaran</span><AppSelect value={paymentFilter} onChange={e=>setPaymentFilter(e.target.value)}><option value="all">Semua</option>{trashView && <option value="trash">Di Tempat Sampah</option>}<option>Belum bayar</option><option>Bayar sebagian</option><option>Lunas</option><option>Draft</option></AppSelect></label>
        <label className="field"><span>Status pesanan</span><AppSelect value={orderFilter} onChange={e=>setOrderFilter(e.target.value)}><option value="all">Semua</option>{['Menunggu','Dalam proses','Selesai','Sudah diambil','Dibatalkan'].map(s=><option key={s}>{s}</option>)}</AppSelect></label>
        <label className="field"><span>Dari tanggal</span><input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label>
        <label className="field"><span>Sampai tanggal</span><input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label>
        <label className="field"><span>Urutkan</span><AppSelect value={sort} onChange={e=>setSort(e.target.value as SortMode)}><option value="newest">Terbaru</option><option value="oldest">Terlama</option><option value="largest">Nilai terbesar</option><option value="customer">Nama pelanggan</option></AppSelect></label>
      </div></Disclosure>
      {filtered.length ? <div className="table-scroll transaction-table-scroll"><table className="transaction-table"><thead><tr><th>Nota / pelanggan</th><th>Tanggal</th><th>Total</th><th>Dibayar</th><th>Sisa</th><th>Status bayar</th><th>Status pesanan</th><th>Aksi</th></tr></thead><tbody>{paged.items.map((t,index) => {
        const rowNumber = paged.startIndex + index + 1
        const tTotal = total(t)
        const tPaid = paid(t)
        const tDebt = debt(t)
        const shortDate = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(t.date))
        return <tr key={t.id} data-transaction-id={t.id} className={`transaction-row ${t.pinned ? 'is-pinned' : ''} ${recentCopy===t.id?'is-recent-copy':''}`}  tabIndex={0} onKeyDown={e=>{if(e.target===e.currentTarget && (e.key==='Enter'||e.key===' ')){e.preventDefault();setSelected(t)}}} onClick={e=>{if(!(e.target as Element).closest('button,a,input,select,textarea,.preview-overlay,[role=menu]'))setSelected(t)}}>
        <td className="transaction-identity"><span className="invoice-identity-heading"><span className="invoice-row-number" aria-label={`Urutan ${rowNumber}`}>#{rowNumber}</span><button className="invoice-link" data-transaction-id={t.id} onClick={() => setSelected(t)}>{t.customer || 'Pelanggan umum'}</button>{t.draft && <span className="badge orange">Draft</span>}{recentCopy===t.id&&<span className="badge blue">Baru disalin</span>}</span><span className="customer-name">{transactionLabel(t)}{!t.draft && ` · ${shortDate}`}</span>{t.deletedAt && <small>Dihapus {new Date(t.deletedAt).toLocaleString('id-ID')}</small>}</td>
        <td data-label="Tgl Nota">{shortDate}</td>
        <td className="transaction-money transaction-col-total" data-label="Total">{rupiah(tTotal)}</td>
        <td className={`transaction-money ${tPaid === 0 ? 'is-zero' : ''}`} data-label="Dibayar">{rupiah(tPaid)}</td>
        <td className="transaction-money transaction-col-summary" data-label="Sisa"><span>{t.status==='Dibatalkan'?'—':rupiah(tDebt)}</span></td>
        <td className="transaction-status-cell" data-label="Status bayar"><StatusBadge label={t.draft ? 'Draft' : paymentStatus(t)} kind="payment"/></td>
        <td className="transaction-status-cell" data-label="Status pesanan"><StatusBadge label={t.status} kind="order"/></td>
        <td className="transaction-mobile-badges-cell" aria-hidden="true"><div className="flex flex-col items-start gap-1.5"><StatusBadge label={t.draft ? 'Draft' : paymentStatus(t)} kind="payment" prefix="Bayar:"/><StatusBadge label={t.status} kind="order" prefix="Pesanan:"/></div></td>
        <td className="transaction-mobile-summary-box" aria-hidden="true"><div className="transaction-mobile-total-card"><span>Total:</span><strong>{rupiah(tTotal)}</strong><small>Dibayar: {rupiah(tPaid)}</small><small className="is-debt">Sisa: {t.status==='Dibatalkan'?'\u2014':rupiah(tDebt)}</small></div></td>
        <td className="transaction-actions"><div className="inline-flex items-center gap-1">{t.pinned && <Pin size={15} className="text-amber-500 shrink-0" aria-label="Dipin"/>}<InvoiceActionMenu transaction={t} detail={() => setSelected(t)} edit={() => navigate('/buat-nota',{state:{transaction:t}})} print={() => { printPending.current=true; setSelected(t) }} pin={() => record(t,'dipin',t.pinned?'Pin dilepas':'Transaksi dipin',{pinned:!t.pinned})} duplicate={() => duplicate(t)} cancel={() => setConfirmDelete(t)} deleteDraft={() => setConfirmDelete(t)}/></div></td>
      </tr>})}</tbody></table></div> : <div className="empty-state"><ReceiptText/><h3>Tidak ada transaksi yang cocok</h3><p>Ubah pencarian atau filter tanggal/status.</p></div>}
      <Pagination page={paged.page} totalItems={filtered.length} onPageChange={setPage} itemLabel="transaksi"/>
      <div className="manager-foot"><span>{filtered.length} transaksi</span><span>Nota final yang dibatalkan tetap tersimpan sebagai arsip.</span></div>
    </section>
    {selected&&selectedReceipt&&!paymentHistoryOpen&&<div className="preview-overlay"><section className="w-full max-w-[440px] md:max-w-[900px] max-h-[90dvh] flex flex-col md:grid md:grid-cols-[minmax(0,1fr)_370px] md:grid-rows-[auto_minmax(0,1fr)_auto] rounded-2xl bg-white shadow-2xl overflow-hidden" role="dialog" aria-label="Detail nota">
      <header className="flex items-start justify-between gap-3 px-5 pt-4 pb-3 border-b border-slate-100 shrink-0 md:col-start-2 md:row-start-1">
        <div>
          <h2 className="text-lg font-bold text-[#1e3a5f]">{transactionLabel(selected)}</h2>
          <p className="mt-0.5 text-xs text-slate-500">{selected.customer||'Pelanggan umum'} · {new Date(selected.date).toLocaleString('id-ID')}</p>
        </div>
        <button type="button" className="icon-button !w-8 !h-8 rounded-full text-slate-400 hover:text-slate-600 shrink-0" onClick={()=>setSelected(null)} aria-label="Tutup detail"><X size={18}/></button>
      </header>
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 flex flex-col gap-3 md:contents">
        <div className="md:col-start-1 md:row-start-1 md:row-span-3 md:overflow-y-auto md:bg-slate-50/70 md:p-5 md:border-r md:border-slate-100">
          <div className="mx-auto max-w-full flex justify-center"><ReceiptView document={selectedReceipt}/></div>
        </div>
        <div className="flex flex-col gap-3 shrink-0 md:col-start-2 md:row-start-2 md:overflow-y-auto md:px-5 md:py-3">
          <div className="hidden md:grid gap-2 rounded-xl border border-slate-200 bg-white p-3">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Status transaksi</span>
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusBadge label={selected.draft ? 'Draft' : paymentStatus(selected)} kind="payment"/>
              <StatusBadge label={selected.status} kind="order"/>
            </div>
          </div>
          <ReceiptInternalPricing transaction={selected}/>
          <div className="grid gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
            <h3 className="font-semibold text-slate-700">Riwayat perubahan</h3>
            {(selected.history??[]).map(history=><p className="text-slate-600" key={history.id}>{new Date(history.date).toLocaleString('id-ID')} · {history.description}</p>)}
            {!selected.history?.length&&<p className="text-slate-500">Belum ada perubahan selain penyimpanan awal.</p>}
          </div>
        </div>
      </div>
      <footer className="p-4 pt-3 border-t border-slate-100 bg-white grid gap-2 shrink-0 md:col-start-2 md:row-start-3 md:px-5">
        {!selected.deletedAt && <Button className="w-full" onClick={()=>void saveReceiptPdf(selectedReceipt,native).then(setPdfMessage).catch(failure=>setPdfMessage(failure instanceof Error?failure.message:String(failure)))}><Download size={16}/>Simpan PDF</Button>}
        {!selected.deletedAt ? (
          <div className={canEditTransaction(selected) ? 'grid grid-cols-2 gap-2' : 'grid grid-cols-1 gap-2'}>
            <Button variant="outline" className="w-full !px-3 !gap-1.5 text-xs whitespace-nowrap" onClick={()=>printReceipt()}><Printer size={14}/>Cetak Ulang</Button>
            {canEditTransaction(selected)&&<Button variant="outline" className="w-full !px-3 !gap-1.5 text-xs whitespace-nowrap" onClick={()=>{setSelected(null);navigate('/buat-nota',{state:{transaction:selected}})}}><Pencil size={14}/>Edit Nota</Button>}
          </div>
        ) : (
          <Button variant="outline" className="w-full text-xs" onClick={()=>setSelected(null)}><X size={14}/>Tutup</Button>
        )}
        {!selected.draft && !selected.deletedAt && <Button variant="outline" className="w-full text-xs" onClick={()=>setPaymentHistoryOpen(true)}>Riwayat pembayaran</Button>}
        {isAndroidNative(native)&&!selected.deletedAt&&<Button variant="outline" className="w-full text-xs" onClick={()=>void shareReceiptPdf(selectedReceipt,native).then(setPdfMessage).catch(failure=>setPdfMessage(failure instanceof Error?failure.message:String(failure)))}>Bagikan PDF</Button>}
        <small className="receipt-share-help">Setelah simpan, lampirkan PDF secara manual lewat WhatsApp.</small>
        {pdfMessage&&<p role="status" className="text-xs text-slate-600">{pdfMessage}</p>}
      </footer>
    </section></div>}
    {paymentHistoryOpen&&selected&&<PaymentsPage transactionId={selected.id} onClose={()=>{setSelected(currentSelected);setPaymentHistoryOpen(false);requestAnimationFrame(()=>document.querySelector<HTMLElement>('[role="dialog"] button')?.focus())}}/>}
    {confirmDelete&&(confirmDelete.draft?<TransactionLifecycleButton transaction={confirmDelete} action="trash" dialogOnly onClose={()=>setConfirmDelete(null)}/>:<CancelTransactionDialog transaction={confirmDelete} onClose={()=>setConfirmDelete(null)}/>)}
  </div>
}


