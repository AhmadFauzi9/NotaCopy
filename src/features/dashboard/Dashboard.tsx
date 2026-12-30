import { AppSelect } from '../../components/ui/app-select'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, ArrowDownLeft, ArrowRight, Banknote, CalendarDays, Check, ClipboardList, Clock3, FilePlus2, Info, ReceiptText, Wallet } from 'lucide-react'
import { useDemo } from '../../state/demo-context'
import { summarize, total, paymentStatus, type Period } from '../../domain/calculations'
import type { Transaction } from '../../domain/models'
import { dateTime, rupiah } from '../../lib/format'
import { Button } from '../../components/ui/button'
import { ConfirmReset } from '../../components/ui/ConfirmReset'
import { TransactionDetail } from './TransactionDetail'
export function Dashboard() {
  const { transactions, reset, native } = useDemo()
  const [period, setPeriod] = useState<Period>('today')
  const [selected, setSelected] = useState<Transaction | null>(null)
  const [notice, setNotice] = useState('')
  const [now] = useState(() => new Date())
  const summary = summarize(transactions.filter(t => !t.draft), period, now)
  const recent = [...summary.selected].sort((a, b) => b.date.localeCompare(a.date))
  const orders = recent.filter(t => ['Menunggu', 'Dalam proses', 'Selesai'].includes(t.status))
  const stats = [
    { label: 'Jumlah transaksi', value: String(summary.count), caption: 'Nota tersimpan (draft tidak dihitung)', icon: ReceiptText, color: 'blue' },
    { label: 'Nilai transaksi', value: rupiah(summary.value), caption: 'Total tagihan setelah diskon', icon: Banknote, color: 'violet' },
    { label: 'Pembayaran diterima', value: rupiah(summary.receipts), caption: 'Berdasarkan tanggal pembayaran', icon: ArrowDownLeft, color: 'green' },
    { label: 'Piutang', value: rupiah(summary.debt), caption: 'Sisa tagihan nota periode ini', icon: Wallet, color: 'orange' },
  ]
  return <div className="dashboard"><div className="page-heading"><div><div className="eyebrow">RINGKASAN USAHA</div><h1>Dashboard</h1><p>Pantau transaksi &amp; pesanan.</p></div><Button size="prominent" asChild><Link to="/buat-nota"><FilePlus2 size={18} />Buat Nota</Link></Button></div>
    <div className="demo-banner"><Info size={18} /><p><strong>Selamat datang di NotaCopy.</strong> {native ? 'Data usaha tersimpan di perangkat dan dapat digunakan tanpa internet.' : 'Anda sedang melihat prototype dengan data fiktif. Semua perubahan bersifat sementara.'}</p><span>{native ? 'MODE OFFLINE' : 'PREVIEW FRONTEND'}</span></div>
    <div className="section-toolbar"><div><h2>Ikhtisar transaksi</h2><p>{new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now)}</p></div><label className="period-select"><CalendarDays size={16} /><span className="sr-only">Filter periode Dashboard</span><AppSelect value={period} onChange={e => setPeriod(e.target.value as Period)}><option value="today">Hari ini</option><option value="week">Minggu ini</option><option value="month">Bulan ini</option><option value="all">Semua waktu</option></AppSelect></label></div>
    <div className="stats-grid">{stats.map(({ label, value, caption, icon: Icon, color }) => <article className="stat-card panel" key={label}><div className="stat-top"><span>{label}</span><span className={`stat-icon ${color}`}><Icon size={19} /></span></div><strong className="stat-value">{value}</strong><p>{caption}</p></article>)}</div>
    <div className="order-summary"><Link to="/pesanan" className="panel order-summary-card"><span className="stat-icon blue"><ClipboardList size={20} /></span><div><span>Pesanan aktif</span><p><strong>{summary.active}</strong> <span>menunggu & dalam proses</span></p></div><ArrowRight size={18} /></Link><Link to="/pesanan" className="panel order-summary-card"><span className="stat-icon orange"><Clock3 size={20} /></span><div><span>Belum diambil</span><p><strong>{summary.uncollected}</strong> <span>selesai, menunggu pelanggan</span></p></div><ArrowRight size={18} /></Link></div>
    <div className="dashboard-columns"><section className="panel transactions-panel"><div className="panel-heading"><div><h2>Transaksi terbaru</h2><p>Nota pada periode yang dipilih</p></div><Link to="/transaksi" className="text-link">Lihat semua <ArrowRight size={15} /></Link></div>{recent.length ? <div className="table-scroll"><table><thead><tr><th>Nota / Pelanggan</th><th>Total</th><th>Pembayaran</th><th aria-label="Detail" /></tr></thead><tbody>{recent.slice(0, 5).map(t => <tr key={t.id}><td><div className="transaction-row-primary"><button data-action="neutral" className="invoice-link" onClick={() => setSelected(t)}>{t.id}</button><span className="customer-name">{t.customer}</span></div><small className="transaction-date">{dateTime(t.date)}</small></td><td className="amount">{rupiah(total(t))}</td><td><span className={`badge ${paymentStatus(t) === 'Lunas' ? 'green' : paymentStatus(t) === 'Belum bayar' ? 'gray' : 'orange'}`}>{paymentStatus(t) === 'Lunas' && <Check size={12} />}{paymentStatus(t)}</span></td><td><button data-action="neutral" className="icon-button" aria-label={`Detail ${t.id}`} onClick={() => setSelected(t)}><FileText size={16} /></button></td></tr>)}</tbody></table></div> : <div className="empty-state"><ReceiptText /><h3>Belum ada transaksi</h3><p>Tidak ada nota pada periode ini. Coba pilih periode lain.</p></div>}<div className="table-note"><Info size={14} />Transaksi dibatalkan tidak masuk ringkasan.</div></section>
    <section className="panel queue-panel"><div className="panel-heading"><div><h2>Perlu perhatian</h2><p>Pesanan pada periode terpilih</p></div><span className="count-badge">{orders.length}</span></div><div className="queue-list">{orders.length ? orders.slice(0, 4).map(t => <button data-action="neutral" key={t.id} className="queue-item" onClick={() => setSelected(t)}><span className={`queue-dot ${t.status === 'Selesai' ? 'green' : 'blue'}`} /><div className="queue-item-copy"><strong>{t.customer || 'Pelanggan umum'}</strong><small>{t.id} · {t.items[0]?.name}</small></div><span className={`badge ${t.status === 'Selesai' ? 'green' : 'blue'}`}>{t.status === 'Selesai' ? 'Siap diambil' : t.status}</span><ArrowRight size={15} /></button>) : <div className="empty-state"><Check /><h3>Semua beres</h3><p>Tidak ada pesanan yang perlu ditangani pada periode ini.</p></div>}</div><Link to="/pesanan" className="queue-footer">Buka pesanan aktif <ArrowRight size={15} /></Link></section></div>
    <div className="dashboard-bottom"><p><Info size={15} />Piutang mengikuti sisa tagihan saat ini; ringkasan ini bukan laporan laba.</p>{!native&&<ConfirmReset onConfirm={() => { reset(); setNotice('Data demo berhasil dikembalikan ke kondisi awal.') }} />}</div><p role="status" className="text-sm text-green-700">{notice}</p><TransactionDetail transaction={selected} close={() => setSelected(null)} />
  </div>
}
