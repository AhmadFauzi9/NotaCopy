import {useBackLayer} from '../../components/ui/useBackLayer'
import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { Button } from '../../components/ui/button'
import { StatusBadge } from '../../components/ui/status-badge'
import type { Transaction } from '../../domain/models'
import { debt, paid, paymentStatus, total } from '../../domain/calculations'
import { dateTime, rupiah } from '../../lib/format'
export function TransactionDetail({ transaction: t, close }: { transaction: Transaction | null; close: () => void }) {
  useBackLayer(!!t,close)
  return <AlertDialog.Root open={!!t} onOpenChange={open => { if (!open) close() }}><AlertDialog.Portal><AlertDialog.Overlay className="dialog-overlay" /><AlertDialog.Content className="dialog-content !p-0 overflow-hidden">{t && <>
    <header className="px-5 pt-5 pb-3.5 border-b border-slate-100">
      <AlertDialog.Title className="text-xl font-semibold text-[#1e3a5f]">{t.id}</AlertDialog.Title>
      <AlertDialog.Description className="mt-1 text-sm text-slate-500">{t.customer || 'Pelanggan umum'} · {dateTime(t.date)} · Data demo</AlertDialog.Description>
    </header>
    <div className="px-5 py-4 max-h-[65dvh] overflow-y-auto">
      <div className="detail-items">{t.items.map((item, i) => <div key={i}><span>{item.name}<small>{item.quantity} × {rupiah(item.price)}</small></span><strong>{rupiah(item.quantity * item.price)}</strong></div>)}<div><span>Diskon</span><span>− {rupiah(t.discount)}</span></div><div><strong>Total nota</strong><strong>{rupiah(total(t))}</strong></div><div><span>Pembayaran valid</span><span>{rupiah(paid(t))}</span></div><div><span>Sisa tagihan</span><strong>{rupiah(debt(t))}</strong></div></div>
      <div className="my-4 flex flex-wrap items-center gap-2"><StatusBadge label={t.status} kind="order"/><StatusBadge label={paymentStatus(t)} kind="payment"/></div>
      <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 grid gap-1.5">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Riwayat pembayaran</h3>
        {t.payments.length ? t.payments.map(p => <div key={p.id} className="flex items-center justify-between gap-2 text-xs text-slate-600"><span>{dateTime(p.date)} · {p.method}{p.cancelled ? ' (Dibatalkan)' : ''}</span><strong className="text-slate-800 tabular-nums">{rupiah(p.amount)}</strong></div>) : <p className="text-xs text-slate-500">Belum ada pembayaran.</p>}
      </div>
    </div>
    <footer className="px-5 py-3.5 border-t border-slate-100 bg-white">
      <AlertDialog.Action asChild><Button className="w-full" onClick={close}>Tutup detail</Button></AlertDialog.Action>
    </footer>
  </>}</AlertDialog.Content></AlertDialog.Portal></AlertDialog.Root>
}
