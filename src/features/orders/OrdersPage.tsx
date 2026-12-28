import { FilterCarousel } from '../../components/ui/FilterCarousel'
import { AppSelect } from '../../components/ui/app-select'
import { useMemo, useRef, useState } from 'react'
import { CircleCheck, CircleX, Clock3, Layers3, LoaderCircle, PackageCheck, Pin, PinOff } from 'lucide-react'
import { useDemo } from '../../state/demo-context'
import { Button } from '../../components/ui/button'
import { isTrashed } from '../../domain/transactionLifecycle'
import { paymentStatus, total } from '../../domain/calculations'
import type { OrderStatus, Transaction } from '../../domain/models'

const statuses: OrderStatus[] = ['Menunggu', 'Dalam proses', 'Selesai', 'Sudah diambil', 'Dibatalkan']
const statusFilters = [
  { label: 'Aktif', icon: Layers3 },
  { label: 'Menunggu', icon: Clock3 },
  { label: 'Dalam proses', icon: LoaderCircle },
  { label: 'Selesai', icon: CircleCheck },
  { label: 'Sudah diambil', icon: PackageCheck },
  { label: 'Dibatalkan', icon: CircleX },
]
export function OrdersPage() {
  const { transactions, save } = useDemo()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Aktif')
  const pinSaving = useRef(false)
  const [pinSavingId, setPinSavingId] = useState('')
  const [pinFeedback, setPinFeedback] = useState('')
  const togglePin = async (transaction: Transaction) => {
    if (pinSaving.current) return
    pinSaving.current = true
    setPinSavingId(transaction.id)
    setPinFeedback('')
    try {
      const saved = await save({
        ...transaction,
        pinned: !transaction.pinned,
        history: [...(transaction.history ?? []), {
          id: crypto.randomUUID(), date: new Date().toISOString(), type: 'dipin',
          description: transaction.pinned ? 'Pin dilepas' : 'Pesanan diprioritaskan',
        }],
      })
      if (saved) setPinFeedback(transaction.pinned ? 'Pin pesanan dilepas.' : 'Pesanan disematkan di bagian atas daftar.')
    } finally {
      pinSaving.current = false
      setPinSavingId('')
    }
  }
  const rows = useMemo(() => transactions.filter(t => !t.draft && !isTrashed(t) && `${t.id} ${t.customer ?? ''}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'Semua' || (filter === 'Aktif' ? ['Menunggu', 'Dalam proses', 'Selesai'].includes(t.status) : t.status === filter))).sort((a,b) => Number(!!b.pinned)-Number(!!a.pinned) || b.date.localeCompare(a.date)), [transactions, query, filter])
  const transition = (t: Transaction, status: OrderStatus) => { const at=new Date().toISOString(); save({ ...t, status, ...(status==='Selesai'?{completedAt:at}:{}), ...(status==='Sudah diambil'?{collectedAt:at}:{}), ...(!['Selesai','Sudah diambil'].includes(status)?{completedAt:undefined,collectedAt:undefined}:{}), history: [...(t.history ?? []), { id: crypto.randomUUID(), date: new Date().toISOString(), type: 'status-pesanan', description: `Status pesanan: ${t.status} → ${status}`, before: t.status, after: status }] }) }
  const [now] = useState(() => Date.now())
  return <main className="page-content"><div className="page-heading"><div><div className="eyebrow">OPERASIONAL</div><h1>Pesanan Aktif</h1><p>Kelola pengerjaan dan pengambilan. Status pembayaran ditampilkan terpisah.</p></div></div>
    <FilterCarousel><div className="order-status-filters" role="group" aria-label="Filter status pesanan">{statusFilters.map(({label,icon:Icon})=><button type="button" key={label} onClick={()=>setFilter(label)} aria-pressed={filter===label}><Icon size={16} aria-hidden="true"/><span>{label}</span></button>)}</div></FilterCarousel><section className="panel filter-panel"><label className="field"><span>Cari nota atau pelanggan</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nomor nota / nama" /></label><label className="field"><span>Status pesanan</span><AppSelect value={filter} onChange={e=>setFilter(e.target.value)}>{['Aktif', 'Semua', ...statuses].map(s=><option key={s}>{s}</option>)}</AppSelect></label></section>
    {pinFeedback && <p className="order-pin-feedback" role="status">{pinFeedback}</p>}
    <section className="panel orders-manager"><div className="table-scroll transaction-table-scroll"><table className="orders-table"><thead><tr><th>Nota / pelanggan</th><th>Tenggat / pengingat</th><th>Nilai pesanan</th><th>Status pembayaran</th><th>Status pesanan</th><th>Tindakan</th></tr></thead><tbody>{rows.map(t=>{const overdue=!!t.deadline && new Date(t.deadline).getTime()<now && !['Sudah diambil','Dibatalkan'].includes(t.status); const readyReminder=t.status==='Selesai' && now-new Date(t.completedAt??t.date).getTime()>86400000; return <tr key={t.id} data-transaction-id={t.id} className={t.pinned ? 'is-pinned' : undefined}><td className="transaction-identity"><strong>{t.customer||'Pelanggan umum'}</strong><span className="customer-name">{t.id}</span></td><td data-label="Tenggat / pengingat">{t.deadline?new Date(t.deadline).toLocaleString('id-ID'): 'Tanpa tenggat'}{overdue&&<span className="badge orange">Terlambat</span>}{readyReminder&&<span className="badge orange">Belum diambil &gt;24 jam</span>}</td><td data-label="Nilai pesanan" className="transaction-money">Rp{total(t).toLocaleString('id-ID')}</td><td data-label="Status pembayaran"><span className={`badge ${paymentStatus(t)==='Lunas'?'green':paymentStatus(t)==='Bayar sebagian'?'orange':'gray'}`}><Clock3 size={13}/>{paymentStatus(t)}</span></td><td data-label="Status pesanan"><span className={`badge ${t.status==='Selesai'||t.status==='Sudah diambil'?'green':t.status==='Dalam proses'?'blue':t.status==='Dibatalkan'?'red':'gray'}`}>{t.status}</span></td><td className="transaction-actions" data-label="Tindakan"><div className="order-status-controls"><AppSelect aria-label={`Status pesanan ${t.id}`} value={t.status} disabled={!!pinSavingId} onChange={e=>transition(t,e.target.value as OrderStatus)}>{statuses.map(s=><option key={s}>{s}</option>)}</AppSelect><Button type="button" variant="outline" className="order-pin-button" aria-pressed={!!t.pinned} aria-label={`${t.pinned ? 'Lepas pin' : 'Pin'} pesanan ${t.id}`} title={t.pinned ? 'Lepas prioritas pesanan' : 'Tampilkan pesanan di bagian atas'} disabled={!!pinSavingId} onClick={()=>void togglePin(t)}>{pinSavingId === t.id ? <LoaderCircle size={16} aria-hidden="true"/> : t.pinned ? <PinOff size={16} aria-hidden="true"/> : <Pin size={16} aria-hidden="true"/>}</Button></div></td></tr>})}</tbody></table></div>{!rows.length&&<div className="empty-state"><h3>Belum ada pesanan</h3><p>Transaksi yang disimpan akan tampil di sini.</p></div>}</section>
  </main>
}




