import { AppSelect } from '../../components/ui/app-select'
import { useMemo, useState } from 'react'
import { Button } from '../../components/ui/button'
import { MetricCard } from '../../components/ui/metric-card'
import { isFinancialTransaction } from '../../domain/transactionLifecycle'
import { debt, total } from '../../domain/calculations'
import { rupiah } from '../../lib/format'
import { useDemo } from '../../state/demo-context'
import { Download } from 'lucide-react'
import { notifyDialog } from '../../platform/appDialog'

type ChartRow = { label: string; amount: number; detail?: string }

const BAR_COLORS = [
  'bg-blue-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-violet-500',
  'bg-sky-500',
]

function SoftBarChart({ title, description, rows, formatValue }: {
  title: string
  description: string
  rows: ChartRow[]
  formatValue: (value: number) => string
}) {
  const maximum = Math.max(...rows.map(row => row.amount), 0)

  return <section className="panel report-chart-card">
    <div className="report-chart-heading"><div><h2>{title}</h2><p>{description}</p></div></div>
    {maximum === 0 ? <div className="report-chart-empty">Belum ada data pada periode ini.</div> : <div className="grid gap-3.5" role="img" aria-label={`${title}. ${rows.map(row => `${row.label}: ${formatValue(row.amount)}`).join('; ')}`}>
      {rows.map((row, index) => {
        const pct = maximum ? Math.round((row.amount / maximum) * 100) : 0
        const barWidth = Math.max(row.amount > 0 ? 4 : 0, pct)
        const colorClass = BAR_COLORS[index % BAR_COLORS.length]
        return <div className="grid gap-1.5" key={row.label}>
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2 min-w-0">
              <strong className="text-[13px] font-semibold text-slate-700 truncate">{row.label}</strong>
              {row.detail && <span className="text-[11px] text-slate-400 shrink-0">{row.detail}</span>}
            </div>
            <strong className="text-[13px] font-bold text-[#1e3a5f] shrink-0 tabular-nums">{formatValue(row.amount)}</strong>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full rounded-full transition-all ${colorClass}`} style={{ width: `${barWidth}%` }} />
          </div>
        </div>
      })}
    </div>}
  </section>
}

export function ReportsPage() {
  const { transactions } = useDemo()
  const [range, setRange] = useState('Bulan ini')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [now] = useState(() => new Date())

  const bounds = useMemo(() => {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    if (range === 'Minggu ini') start.setDate(start.getDate() - (start.getDay() + 6) % 7)
    if (range === 'Bulan ini') start.setDate(1)
    if (range === 'Rentang tanggal' && from) {
      const [year, month, day] = from.split('-').map(Number)
      start.setFullYear(year ?? now.getFullYear(), (month ?? 1) - 1, day ?? 1)
      start.setHours(0, 0, 0, 0)
    }
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
    if (range === 'Rentang tanggal' && to) {
      const [year, month, day] = to.split('-').map(Number)
      end.setFullYear(year ?? now.getFullYear(), (month ?? 1) - 1, (day ?? 1) + 1)
      end.setHours(0, 0, 0, 0)
    }
    return { start, end }
  }, [range, from, to, now])

  const inRange = (value: string) => {
    const date = new Date(value)
    return date >= bounds.start && date < bounds.end
  }
  const eligible = transactions.filter(isFinancialTransaction)
  const rows = eligible.filter(transaction => inRange(transaction.date))
  const receipts = eligible.reduce((sum, transaction) => sum + transaction.payments.filter(payment => !payment.cancelled && inRange(payment.date)).reduce((subtotal, payment) => subtotal + payment.amount, 0), 0)
  const amount = rows.reduce((sum, transaction) => sum + total(transaction), 0)
  const debts = rows.reduce((sum, transaction) => sum + debt(transaction), 0)
  const services = new Map<string, { quantity: number; amount: number }>()
  for (const transaction of rows) for (const item of transaction.items) {
    const current = services.get(item.name) ?? { quantity: 0, amount: 0 }
    current.quantity += item.quantity
    current.amount += item.calculation ? item.calculation.subtotal - item.calculation.discountAmount : item.quantity * item.price - (item.discount ?? 0)
    services.set(item.name, current)
  }
  const topServices = [...services].map(([name, service]) => ({ label: name, amount: service.amount, detail: `Jumlah ${service.quantity}` })).sort((a, b) => b.amount - a.amount).slice(0, 5)
  const moneyRows: ChartRow[] = [
    { label: 'Nilai transaksi', amount },
    { label: 'Pembayaran diterima', amount: receipts },
    { label: 'Sisa tagihan', amount: debts },
  ]

  return <main className="page-content reports-page">
    <div className="page-heading"><div><div className="eyebrow">RINGKASAN USAHA</div><h1>Laporan</h1><p>Nilai transaksi, pembayaran diterima, dan piutang ditampilkan terpisah.</p></div><Button variant="outline" onClick={() => void notifyDialog('Ekspor laporan', 'Ekspor file laporan belum tersedia. Data tetap dapat dilihat pada halaman ini.')}><Download size={16} aria-hidden="true"/>Ekspor laporan</Button></div>
    <section className="panel filter-panel"><label className="field"><span>Periode</span><AppSelect aria-label="Periode" value={range} onChange={event => setRange(event.target.value)}>{['Hari ini', 'Minggu ini', 'Bulan ini', 'Rentang tanggal'].map(option => <option key={option}>{option}</option>)}</AppSelect></label>{range === 'Rentang tanggal' && <><label className="field"><span>Dari</span><input type="date" value={from} onChange={event => setFrom(event.target.value)} /></label><label className="field"><span>Sampai</span><input type="date" value={to} onChange={event => setTo(event.target.value)} /></label></>}</section>
    <div className="report-cards"><MetricCard label="Jumlah transaksi" value={rows.length} icon="receipt"/><MetricCard label="Nilai transaksi" value={rupiah(amount)} icon="wallet"/><MetricCard label="Pembayaran diterima pada periode" value={rupiah(receipts)} icon="payment"/><MetricCard label="Piutang transaksi periode" value={rupiah(debts)} icon="debt"/></div>
    <div className="report-visuals"><SoftBarChart title="Ringkasan keuangan" description="Perbandingan nilai pada periode yang dipilih." rows={moneyRows} formatValue={rupiah} /><SoftBarChart title="Layanan teratas" description="Lima layanan dengan nilai transaksi tertinggi." rows={topServices} formatValue={rupiah} /></div>
    <section className="panel report-services-table"><h2>Rincian layanan</h2><div className="table-scroll"><table><thead><tr><th>Layanan</th><th>Kuantitas</th><th>Nilai item</th></tr></thead><tbody>{[...services].map(([name, service]) => <tr key={name}><td>{name}</td><td>{service.quantity}</td><td>{rupiah(service.amount)}</td></tr>)}</tbody></table></div>{!services.size && <p className="report-services-empty">Belum ada transaksi pada periode ini.</p>}</section>
  </main>
}
