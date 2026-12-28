import { AppSelect } from '../../components/ui/app-select'
import type { ReactNode } from 'react'
import { printReceipt } from '../../platform/receiptPrint'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Info, Pin, ReceiptText, Search } from 'lucide-react'
import { debt, paid, paymentStatus, total } from '../../domain/calculations'
import type { Transaction, TransactionHistoryEvent } from '../../domain/models'
import { rupiah, transactionLabel } from '../../lib/format'
import { useDemo } from '../../state/demo-context'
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
function ReceiptInternalPricing({ transaction }: { transaction: Transaction }) {
  const items = transaction.items.filter(item => item.calculation)
  if (!items.length) return null
  return <section className="receipt-internal-pricing"><h3>Rincian tarif internal</h3>{items.map(item => {
    const snapshot = item.calculation
    if (!snapshot) return null
    return <article key={item.id ?? `${item.name}-${snapshot.serviceId}`}><strong>{item.name}</strong>
      <span>Tarif otomatis satu sisi {rupiah(snapshot.automaticUnitPrice)} · tarif aktual {rupiah(snapshot.unitPrice)}{snapshot.singleSidedOverride !== undefined ? ' · override aktif' : ''}</span>
      {(snapshot.automaticDuplexUnitPrice !== undefined || snapshot.duplexUnitPrice !== undefined) && <span>Tarif otomatis dua sisi {rupiah(snapshot.automaticDuplexUnitPrice ?? 0)} · tarif aktual {rupiah(snapshot.duplexUnitPrice ?? snapshot.automaticDuplexUnitPrice ?? 0)}{snapshot.doubleSidedOverride !== undefined ? ' · override aktif' : ''}</span>}
      {snapshot.tierMinimumQuantity !== null && <span>Harga grosir mulai {snapshot.tierMinimumQuantity} {snapshot.unit}</span>}
    </article>
  })}</section>
}
export function InvoiceList({ initialFilter = 'all', afterHeading }: { initialFilter?: string; afterHeading?: ReactNode }) {
  const { transactions, save, removeDraft, settings, native } = useDemo()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [paymentFilter, setPaymentFilter] = useState(initialFilter)
  const [orderFilter, setOrderFilter] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [sort, setSort] = useState<SortMode>('newest')
  const [selected, setSelected] = useState<Transaction | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<Transaction | null>(null)
  const [pdfMessage, setPdfMessage] = useState('')
  const printPending = useRef(false)
  useEffect(() => { if (printPending.current && selected) { printPending.current = false; printReceipt() } }, [selected])
  const trashView = initialFilter === 'trash'
  const selectedReceipt = selected ? createReceiptDocument(selected, settings) : null
  const filtered = useMemo(() => transactions.filter(transaction => {
    const text = `${transaction.id} ${transactionLabel(transaction)} ${transaction.customer ?? ''}`.toLowerCase()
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
  const record = (transaction: Transaction, type: TransactionHistoryEvent['type'], description: string, patch: Partial<Transaction>) => {
    save({ ...transaction, ...patch, history: [...(transaction.history ?? []), event(type, description)] })
  }
  const duplicate = (transaction: Transaction) => {
    const now = new Date().toISOString()
    save({ ...structuredClone(transaction), id: `NC-${String(Date.now()).slice(-8)}`, date: now, draft: true, pinned: false, payments: [], history: [event('disalin', `Draft disalin dari ${transaction.id}`)] })
  }
  const cancel = async (transaction: Transaction) => {
    const ok = await save({ ...transaction, status: 'Dibatalkan', draft: false, history: [...(transaction.history ?? []), event('dibatalkan', 'Nota ditandai dibatalkan; pembayaran historis tetap disimpan.')] })
    if (ok) setConfirmDelete(null)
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
      {filtered.length ? <div className="table-scroll transaction-table-scroll"><table className="transaction-table"><thead><tr><th>Nota / pelanggan</th><th>Tanggal</th><th>Total</th><th>Dibayar</th><th>Sisa</th><th>Status bayar</th><th>Status pesanan</th><th>Aksi</th></tr></thead><tbody>{filtered.map(t => <tr key={t.id} data-transaction-id={t.id} className={`transaction-row ${t.pinned ? 'is-pinned' : ''}`} tabIndex={0} onKeyDown={e=>{if(e.target===e.currentTarget && (e.key==='Enter'||e.key===' ')){e.preventDefault();setSelected(t)}}} onClick={e=>{if(!(e.target as Element).closest('button,a,input,select,textarea,.preview-overlay,[role=menu]'))setSelected(t)}}>
        <td className="transaction-identity"><button className="invoice-link" data-transaction-id={t.id} onClick={() => setSelected(t)}>{t.customer || 'Pelanggan umum'}</button><span className="customer-name">{transactionLabel(t)}</span>{t.draft && <span className="badge orange">Draft</span>}{t.deletedAt && <small>Dihapus {new Date(t.deletedAt).toLocaleString('id-ID')}</small>}</td>
        <td data-label="Tanggal">{new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(t.date))}</td>
        <td className="transaction-money" data-label="Total">{rupiah(total(t))}</td>
        <td className="transaction-money" data-label="Dibayar">{rupiah(paid(t))}</td>
        <td className="transaction-money" data-label="Sisa">{rupiah(debt(t))}</td>
        <td data-label="Status bayar"><StatusBadge label={t.draft ? 'Draft' : paymentStatus(t)} kind="payment"/></td>
        <td data-label="Status pesanan"><StatusBadge label={t.status} kind="order"/></td>
        <td className="transaction-actions"><div className="inline-flex items-center gap-1">{t.pinned && <Pin size={15} className="text-amber-500 shrink-0" aria-label="Dipin"/>}<InvoiceActionMenu transaction={t} detail={() => setSelected(t)} edit={() => navigate('/buat-nota',{state:{transaction:t}})} print={() => { printPending.current=true; setSelected(t) }} pin={() => record(t,'dipin',t.pinned?'Pin dilepas':'Transaksi dipin',{pinned:!t.pinned})} duplicate={() => duplicate(t)} cancel={() => setConfirmDelete(t)} deleteDraft={() => setConfirmDelete(t)}/></div></td>
      </tr>)}</tbody></table></div> : <div className="empty-state"><ReceiptText/><h3>Tidak ada transaksi yang cocok</h3><p>Ubah pencarian atau filter tanggal/status.</p></div>}
      <div className="manager-foot"><span>{filtered.length} transaksi</span><span>Nota final yang dibatalkan tetap tersimpan sebagai arsip.</span></div>
    </section>
    {selected&&selectedReceipt&&<div className="preview-overlay"><section className="invoice-detail" role="dialog" aria-label="Detail nota"><button className="detail-close" onClick={()=>setSelected(null)} aria-label="Tutup detail">×</button><h2>{transactionLabel(selected)}</h2><p>{selected.customer||'Pelanggan umum'} · {new Date(selected.date).toLocaleString('id-ID')}</p><div className="invoice-detail-content"><div className="receipt-print-root invoice-detail-preview"><ReceiptView document={selectedReceipt}/></div><div className="invoice-detail-tools"><ReceiptInternalPricing transaction={selected}/><h3>Riwayat perubahan</h3>{(selected.history??[]).map(history=><p className="history-event" key={history.id}>{new Date(history.date).toLocaleString('id-ID')} · {history.description}</p>)}{!selected.history?.length&&<p>Belum ada perubahan selain penyimpanan awal.</p>}<div className="invoice-actions"><Button variant="outline" onClick={()=>setSelected(null)}>Tutup</Button>{!selected.deletedAt && <><Button variant="outline" onClick={()=>{setSelected(null);navigate('/buat-nota',{state:{transaction:selected}})}}>Edit nota</Button><Button variant="outline" onClick={()=>printReceipt()}>Cetak ulang nota</Button><Button onClick={()=>void saveReceiptPdf(selectedReceipt,native).then(setPdfMessage).catch(failure=>setPdfMessage(failure instanceof Error?failure.message:String(failure)))}>Simpan PDF</Button>{isAndroidNative(native)&&<Button variant="outline" onClick={()=>void shareReceiptPdf(selectedReceipt,native).then(setPdfMessage).catch(failure=>setPdfMessage(failure instanceof Error?failure.message:String(failure)))}>Bagikan PDF</Button>}{!selected.draft && <Button variant="outline" onClick={()=>navigate('/pembayaran',{state:{transactionId:selected.id}})}>Riwayat pembayaran</Button>}</>}</div><small className="receipt-share-help">Setelah simpan, lampirkan PDF secara manual lewat WhatsApp.</small>{pdfMessage&&<p role="status">{pdfMessage}</p>}</div></div></section></div>}
    {confirmDelete&&<div className="preview-overlay"><section className="preview-paper"><h2>{confirmDelete.draft?'Hapus draft?':'Batalkan nota?'}</h2><p>{confirmDelete.draft?'Draft akan dihapus.':'Nota final tetap diarsipkan dan tidak dihapus permanen. Pembayaran historis tetap tercatat.'}</p><div className="invoice-actions"><Button variant="outline" onClick={()=>setConfirmDelete(null)}>Batal</Button><Button onClick={()=>{if(confirmDelete.draft){void removeDraft(confirmDelete.id).then(ok=>{if(ok)setConfirmDelete(null)})}else void cancel(confirmDelete)}}>Konfirmasi</Button></div></section></div>}
  </div>
}


