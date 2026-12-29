import { debt, paid, total } from './calculations'
import type { Transaction } from './models'
import { isFinancialTransaction } from './transactionLifecycle'

export function financialReport(transactions: Transaction[], inRange: (date: string) => boolean) {
  const eligible = transactions.filter(isFinancialTransaction)
  const rows = eligible.filter(t => inRange(t.date))
  const amount = rows.reduce((sum, t) => sum + total(t), 0)
  const cohortPaid = rows.reduce((sum, t) => sum + paid(t), 0)
  const debts = rows.reduce((sum, t) => sum + debt(t), 0)
  const payments = eligible.flatMap(t => t.payments.filter(p => !p.cancelled && inRange(p.date)).map(payment => ({ transaction: t, payment })))
  return { rows, amount, cohortPaid, debts, payments, receipts: payments.reduce((sum, p) => sum + p.payment.amount, 0), settledRatio: amount > 0 ? cohortPaid / amount : 0 }
}
export function financialReportCsv(report: ReturnType<typeof financialReport>, period: string) {
  const csvCell = (value: string | number) => { let text = String(value); if (/^[=+@\-\t\r]/.test(text)) text = "'" + text; return '"' + text.replaceAll('"', '""') + '"' }
  const rows: (string | number)[][] = [
    ['Jenis', 'Nomor nota', 'Pelanggan', 'Tanggal', 'Total', 'Dibayar aktif', 'Sisa', 'Nilai', 'Keterangan'],
    ['Ringkasan', '', '', '', '', '', '', report.amount, 'Nilai transaksi berdasarkan tanggal nota: ' + period],
    ['Ringkasan', '', '', '', '', '', '', report.receipts, 'Pembayaran diterima berdasarkan tanggal pembayaran: ' + period],
    ['Ringkasan', '', '', '', '', '', '', report.debts, 'Sisa kelompok nota periode, kondisi terkini'],
    ['Ringkasan', '', '', '', '', '', '', report.settledRatio, 'Rasio Pelunasan Transaksi: pembayaran aktif kelompok nota / nilai kelompok nota'],
    ...report.rows.map(t => ['Nota', t.id, t.customer ?? '', t.date, total(t), paid(t), debt(t), '', 'Snapshot dan pembayaran aktif terkini']),
    ...report.payments.map(({ transaction: t, payment: p }) => ['Penerimaan', t.id, t.customer ?? '', p.date, '', '', '', p.amount, p.method]),
  ]
  return '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n')
}
