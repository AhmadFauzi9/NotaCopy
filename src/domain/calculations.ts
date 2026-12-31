import type { Transaction } from './models'
import { isFinancialTransaction } from './transactionLifecycle'
import {isUnfinishedOrder} from './orderStatus'
export type Period = 'today' | 'week' | 'month' | 'all'
export const total = (t: Transaction) => Math.max(0, t.items.reduce((s, i) => s + (i.calculation ? i.calculation.subtotal - i.calculation.discountAmount : i.quantity * i.price - (i.discount ?? 0)), 0) - t.discount)
export const paid = (t: Transaction) => t.payments.filter(p => !p.cancelled).reduce((s, p) => s + p.amount, 0)
export const debt = (t: Transaction) => Math.max(0, total(t) - paid(t))
export const paymentStatus = (t: Transaction) => debt(t) === 0 ? 'Lunas' : paid(t) > 0 ? 'Bayar sebagian' : 'Belum bayar'
export function inPeriod(date: string, period: Period, now: Date) {
  if (period === 'all') return true
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (period === 'week') start.setDate(start.getDate() - (start.getDay() + 6) % 7)
  if (period === 'month') start.setDate(1)
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return new Date(date) >= start && new Date(date) < end
}
export function summarize(transactions: Transaction[], period: Period, now: Date) {
  const valid = transactions.filter(isFinancialTransaction)
  const selected = valid.filter(t => inPeriod(t.date, period, now))
  return {
    selected,
    count: selected.length,
    value: selected.reduce((s, t) => s + total(t), 0),
    receipts: valid.reduce((s, t) => s + t.payments.filter(p => !p.cancelled && inPeriod(p.date, period, now)).reduce((a, p) => a + p.amount, 0), 0),
    debt: selected.reduce((s, t) => s + debt(t), 0),
    active: selected.filter(t => isUnfinishedOrder(t.status)).length,
    uncollected: selected.filter(t => t.status === 'Selesai').length,
  }
}
