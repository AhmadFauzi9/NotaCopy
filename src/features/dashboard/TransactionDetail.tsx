import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { Button } from '../../components/ui/button'
import { StatusBadge } from '../../components/ui/status-badge'
import type { Transaction } from '../../domain/models'
import { debt, paid, paymentStatus, total } from '../../domain/calculations'
import { dateTime, rupiah } from '../../lib/format'
export function TransactionDetail({ transaction: t, close }: { transaction: Transaction | null; close: () => void }) {
  return <AlertDialog.Root open={!!t} onOpenChange={open => { if (!open) close() }}><AlertDialog.Portal><AlertDialog.Overlay className="dialog-overlay" /><AlertDialog.Content className="dialog-content">{t && <><AlertDialog.Title className="text-xl font-semibold">{t.id}</AlertDialog.Title><AlertDialog.Description className="mt-1 mb-5 text-sm text-slate-500">{t.customer || 'Pelanggan umum'} · {dateTime(t.date)} · Data demo</AlertDialog.Description><div className="detail-items">{t.items.map((item, i) => <div key={i}><span>{item.name}<small>{item.quantity} × {rupiah(item.price)}</small></span><strong>{rupiah(item.quantity * item.price)}</strong></div>)}<div><span>Diskon</span><span>− {rupiah(t.discount)}</span></div><div><strong>Total nota</strong><strong>{rupiah(total(t))}</strong></div><div><span>Pembayaran valid</span><span>{rupiah(paid(t))}</span></div><div><span>Sisa tagihan</span><strong>{rupiah(debt(t))}</strong></div></div>
  <div className="my-4 flex flex-wrap items-center gap-2"><StatusBadge label={t.status} kind="order"/><StatusBadge label={paymentStatus(t)} kind="payment"/></div>
  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 grid gap-1.5">
    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Riwayat pembayaran</h3>
    {t.payments.length ? t.payments.map(p => <div key={p.id} className="flex items-center justify-between gap-2 text-xs text-slate-600"><span>{dateTime(p.date)} · {p.method}{p.cancelled ? ' (Dibatalkan)' : ''}</span><strong className="text-slate-800 tabular-nums">{rupiah(p.amount)}</strong></div>) : <p className="text-xs text-slate-500">Belum ada pembayaran.</p>}
  </div>
  <AlertDialog.Action asChild><Button className="mt-4 w-full" onClick={close}>Tutup detail</Button></AlertDialog.Action></>}</AlertDialog.Content></AlertDialog.Portal></AlertDialog.Root>
}
