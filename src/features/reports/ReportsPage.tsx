import {PageBackButton} from '../../components/ui/page-back-button'
import {financialReport,financialReportCsv} from '../../domain/financialReport'
import {exportReportCsv} from '../../platform/reportExport'
import {feedback} from '../../platform/feedback'
import { useMemo, useState } from 'react'
import { Button } from '../../components/ui/button'
import { Pagination } from '../../components/ui/pagination'
import { paginateItems } from '../../lib/pagination'
import { MetricCard } from '../../components/ui/metric-card'
import { rupiah } from '../../lib/format'
import { useDemo } from '../../state/demo-context'
import { Download, Info } from 'lucide-react'

type ChartRow = { label: string; amount: number; detail?: string }

const LOLLIPOP_COLORS = [
  { line: 'bg-blue-500', dot: 'bg-blue-500', badge: 'bg-blue-50 text-blue-700' },
  { line: 'bg-emerald-500', dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700' },
  { line: 'bg-amber-500', dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700' },
  { line: 'bg-violet-500', dot: 'bg-violet-500', badge: 'bg-violet-50 text-violet-700' },
  { line: 'bg-sky-500', dot: 'bg-sky-500', badge: 'bg-sky-50 text-sky-700' },
]

function FinancialGaugeChart({ amount, receipts, debts }: { amount: number; receipts: number; debts: number }) {
  const totalBase = receipts + debts
  const receivedPct = totalBase > 0 ? Math.round((receipts / totalBase) * 100) : 0
  const debtPct = totalBase > 0 ? 100 - receivedPct : 0
  const radius = 84
  const arcLen = Math.PI * radius
  const receivedLen = totalBase > 0 ? (receipts / totalBase) * arcLen : 0
  const debtLen = totalBase > 0 ? arcLen - receivedLen : 0

  return (
    <section className="panel report-chart-card">
      <div className="report-chart-heading">
        <div>
          <h2>Rasio Pelunasan Transaksi</h2>
          <p>Pembayaran aktif dan sisa kelompok nota periode ini, berdasarkan kondisi terkini</p>
        </div>
      </div>
      {totalBase === 0 ? (
        <div className="report-chart-empty">Belum ada data pada periode ini.</div>
      ) : (
        <div className="grid gap-3">
          <div className="relative flex flex-col items-center pt-2">
            <div className="w-full flex justify-between text-xs px-1 mb-1">
              <div className="text-left">
                <span className="text-slate-500 block">Diterima:</span>
                <strong className="text-[#1e3a5f] font-bold">{rupiah(receipts)}</strong>
                <span className="text-slate-400 block">({receivedPct}%)</span>
              </div>
              <div className="text-right">
                <span className="text-slate-500 block">Piutang:</span>
                <strong className="text-[#1e3a5f] font-bold">{rupiah(debts)}</strong>
                <span className="text-slate-400 block">({debtPct}%)</span>
              </div>
            </div>
            <svg viewBox="0 0 220 120" className="w-full max-w-[230px] -mt-6 overflow-visible" aria-label={`Diterima ${rupiah(receipts)} (${receivedPct}%), Piutang ${rupiah(debts)} (${debtPct}%)`}>
              <path d="M 26 108 A 84 84 0 0 1 194 108" fill="none" stroke="var(--nc-chart-track)" strokeWidth="22" strokeLinecap="butt" />
              {receivedLen > 0 && (
                <path
                  d="M 26 108 A 84 84 0 0 1 194 108"
                  fill="none"
                  stroke="var(--nc-chart-paid)"
                  strokeWidth="22"
                  strokeDasharray={`${receivedLen} ${arcLen}`}
                />
              )}
              {debtLen > 0 && (
                <path
                  d="M 26 108 A 84 84 0 0 1 194 108"
                  fill="none"
                  stroke="var(--nc-chart-debt)"
                  strokeWidth="22"
                  strokeDasharray={`${debtLen} ${arcLen}`}
                  strokeDashoffset={-receivedLen}
                />
              )}
            </svg>
            <div className="text-center -mt-9">
              <strong className="block text-lg font-bold text-[#1e3a5f] tabular-nums">{rupiah(amount)}</strong>
              <span className="text-[11px] text-slate-400">Total Transaksi</span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              Diterima: <strong className="text-[#1e3a5f]">{rupiah(receipts)}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
              Piutang: <strong className="text-[#1e3a5f]">{rupiah(debts)}</strong>
            </span>
          </div>
        </div>
      )}
    </section>
  )
}

function TopServicesChart({ rows, formatValue }: {
  rows: ChartRow[]
  formatValue: (value: number) => string
}) {
  const maximum = Math.max(...rows.map(row => row.amount), 0)

  return <section className="panel report-chart-card">
    <div className="report-chart-heading"><div><h2>Layanan Teratas</h2><p>Lima layanan dengan kontribusi nilai tertinggi.</p></div></div>
    {maximum === 0 ? <div className="report-chart-empty">Belum ada data pada periode ini.</div> : <div className="grid gap-3.5" role="img" aria-label={`Layanan Teratas. ${rows.map(row => `${row.label}: ${formatValue(row.amount)}`).join('; ')}`}>
      {rows.map((row, index) => {
        const pct = maximum ? Math.round((row.amount / maximum) * 100) : 0
        const barWidth = Math.max(row.amount > 0 ? 8 : 0, pct)
        const palette = LOLLIPOP_COLORS[index % LOLLIPOP_COLORS.length]
        return <div className="grid grid-cols-[minmax(0,1fr)_minmax(70px,1fr)_auto] items-center gap-2.5" key={row.label}>
          <div className="flex items-center gap-1.5 min-w-0">
            <strong className="text-[12px] font-medium text-slate-700 truncate">{row.label}</strong>
            {row.detail && <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 ${palette.badge}`}>{row.detail.replace('Jumlah ', '')}</span>}
          </div>
          <div className="flex items-center min-w-0">
            <div className={`h-[3px] rounded-full ${palette.line}`} style={{ width: `${barWidth}%` }} />
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 -ml-1 ${palette.dot}`} />
          </div>
          <strong className="text-[12px] font-bold text-[#1e3a5f] shrink-0 tabular-nums text-right">{formatValue(row.amount)}</strong>
        </div>
      })}
    </div>}
  </section>
}

export function ReportsPage() {
  const { transactions,native } = useDemo()
  const [range, setRange] = useState('Bulan ini')
  const [tab, setTab] = useState<'Ringkasan' | 'Layanan' | 'Tabel'>('Ringkasan')
  const [servicePage, setServicePage] = useState(1)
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
  const report=financialReport(transactions,inRange)
  const {rows,amount,cohortPaid,debts,receipts}=report
  const services = new Map<string, { quantity: number; amount: number }>()
  for (const transaction of rows) for (const item of transaction.items) {
    const current = services.get(item.name) ?? { quantity: 0, amount: 0 }
    current.quantity += item.quantity
    current.amount += item.calculation ? item.calculation.subtotal - item.calculation.discountAmount : item.quantity * item.price - (item.discount ?? 0)
    services.set(item.name, current)
  }
  const topServices = [...services].map(([name, service]) => ({ label: name, amount: service.amount, detail: `Jumlah ${service.quantity}` })).sort((a, b) => b.amount - a.amount).slice(0, 5)

  return <main className="page-content reports-page">
    <div className="page-heading"><div><div className="eyebrow">RINGKASAN USAHA</div><h1>Laporan</h1><p>Transaksi, bayar, &amp; piutang.</p></div><Button variant="outline" onClick={()=>void exportReportCsv(financialReportCsv(report,bounds.start.toLocaleDateString('id-ID')+' - '+new Date(bounds.end.getTime()-1).toLocaleDateString('id-ID')),native).then(message=>feedback.info(message,'report-export')).catch(reason=>feedback.error('Ekspor laporan gagal: '+String(reason),'report-export'))}><Download size={16} aria-hidden="true"/>Ekspor laporan</Button><PageBackButton/></div>
    <section className="panel filter-panel !w-full flex flex-wrap !items-center justify-between gap-3">
      <div className="report-period-options flex w-full sm:w-auto items-center gap-1 rounded-lg p-1" role="group" aria-label="Pilihan cepat periode">
        {(['Hari ini', 'Minggu ini', 'Bulan ini', 'Rentang tanggal'] as const).map(option => (
          <button data-action="neutral"
            key={option}
            type="button"
            onClick={() => setRange(option)}
            className={`flex-1 sm:flex-initial text-center whitespace-nowrap px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${range === option ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
          >
            {option === 'Minggu ini' ? '7 hari' : option}
          </button>
        ))}
      </div>
      {range === 'Rentang tanggal' ? (
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 min-w-0"><span>Dari</span><input type="date" className="h-[36px] min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700" value={from} onChange={event => setFrom(event.target.value)} /></label>
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 min-w-0"><span>Sampai</span><input type="date" className="h-[36px] min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700" value={to} onChange={event => setTo(event.target.value)} /></label>
        </div>
      ) : (
        <p className="hidden lg:flex items-center gap-1.5 ml-auto text-right text-xs text-slate-400">
          <Info size={14} className="shrink-0" aria-hidden="true" />
          <span>Pilih "Rentang tanggal" untuk menentukan tanggal mulai &amp; akhir.</span>
        </p>
      )}
    </section>
    <div className="report-cards"><MetricCard label="Jumlah transaksi" value={rows.length} icon="receipt"/><MetricCard label="Nilai transaksi" value={rupiah(amount)} icon="wallet"/><MetricCard label="Pembayaran diterima pada periode" value={rupiah(receipts)} icon="payment"/><MetricCard label="Piutang transaksi periode" value={rupiah(debts)} icon="debt"/></div>
    <div className="sm:hidden flex flex-wrap items-center justify-between gap-3 mb-3">
      <div className="service-filter-tabs !m-0 w-full" role="tablist" aria-label="Tampilan laporan">
        {(['Ringkasan', 'Layanan', 'Tabel'] as const).map(item => (
          <button data-action="neutral" key={item} type="button" role="tab" aria-selected={tab === item} aria-pressed={tab === item} onClick={() => setTab(item)}>
            {item}
          </button>
        ))}
      </div>
    </div>
    <div className="sm:hidden">
      {tab === 'Ringkasan' && (
        <div className="report-visuals"><FinancialGaugeChart amount={amount} receipts={cohortPaid} debts={debts} /></div>
      )}
      {tab === 'Layanan' && (
        <div className="report-visuals"><TopServicesChart rows={topServices} formatValue={rupiah} /></div>
      )}
      {tab === 'Tabel' && (() => {
        const pagedServices = paginateItems([...services], servicePage)
        return <section className="panel report-services-table"><h2>Rincian layanan</h2><div className="table-scroll"><table><thead><tr><th>Layanan</th><th>Kuantitas</th><th>Nilai item</th></tr></thead><tbody>{pagedServices.items.map(([name, service]) => <tr key={name}><td>{name}</td><td>{service.quantity}</td><td>{rupiah(service.amount)}</td></tr>)}</tbody></table></div>{!services.size && <p className="report-services-empty">Belum ada transaksi pada periode ini.</p>}<Pagination page={pagedServices.page} totalItems={services.size} onPageChange={setServicePage} itemLabel="layanan"/></section>
      })()}
    </div>
    <div className="hidden sm:block">
      <div className="report-visuals"><FinancialGaugeChart amount={amount} receipts={receipts} debts={debts} /><TopServicesChart rows={topServices} formatValue={rupiah} /></div>
      {(() => {
        const pagedServices = paginateItems([...services], servicePage)
        return <section className="panel report-services-table"><h2>Rincian layanan</h2><div className="table-scroll"><table><thead><tr><th>Layanan</th><th>Kuantitas</th><th>Nilai item</th></tr></thead><tbody>{pagedServices.items.map(([name, service]) => <tr key={name}><td>{name}</td><td>{service.quantity}</td><td>{rupiah(service.amount)}</td></tr>)}</tbody></table></div>{!services.size && <p className="report-services-empty">Belum ada transaksi pada periode ini.</p>}<Pagination page={pagedServices.page} totalItems={services.size} onPageChange={setServicePage} itemLabel="layanan"/></section>
      })()}
    </div>
  </main>
}
