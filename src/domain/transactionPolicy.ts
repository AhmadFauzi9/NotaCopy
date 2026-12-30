import type { Payment, Transaction } from './models'
import { debt, paid, total } from './calculations'

export const paymentCancellationReasons = ['Salah memasukkan nominal', 'Salah metode pembayaran', 'Pembayaran tercatat dua kali', 'Pembayaran sebenarnya belum diterima', 'Alasan lainnya'] as const
export interface AddPaymentRequest { transactionId: string; payment: Payment }
export interface CancelPaymentRequest { transactionId: string; paymentId: string; reason: string; note?: string }
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const content = (t: Transaction) => [t.customerId, t.customer, t.date, t.items, t.discount, t.discountInput, t.notes, t.deadline, t.editorContext, !!t.draft]
export function canEditTransaction(t: Transaction) { return !t.deletedAt && t.status !== 'Dibatalkan' && (!!t.draft || debt(t) > 0) }
export function assertCanCancelTransaction(t: Transaction, reason?: string) {
  if (t.deletedAt || t.draft || t.status === 'Dibatalkan') throw new Error('Nota ini tidak dapat dibatalkan.')
  if (t.payments.some(p => !p.cancelled)) throw new Error('Nota memiliki pembayaran aktif. Pembatalan nota ditolak. Pengembalian uang nyata belum didukung.')
  if (!reason?.trim()) throw new Error('Alasan pembatalan nota wajib diisi.')
}
export function assertTransactionUpdate(old: Transaction | undefined, next: Transaction, paymentOperation = false) {
  const ids=new Set<string>()
  for(const p of next.payments){if(!p.id||ids.has(p.id)||!Number.isSafeInteger(p.amount)||p.amount<=0)throw new Error('Pembayaran harus Rupiah positif dengan ID unik.');ids.add(p.id)}
  if(paid(next)>total(next))throw new Error('Total nota tidak boleh lebih kecil dari pembayaran aktif.')
  if (!old) return
  if (old.deletedAt) throw new Error('Nota di Tempat Sampah tidak dapat diubah.')
  if (!old.draft && next.draft) throw new Error('Nota final tidak dapat menjadi draft.')
  if (old.status === 'Dibatalkan' && (!same(content(old), content(next)) || next.status !== old.status || !same(old.payments, next.payments))) throw new Error('Nota dibatalkan bersifat baca saja.')
  if (!old.draft && !same(old.payments, next.payments) && !paymentOperation) throw new Error('Pembayaran tambahan dan koreksi harus menggunakan proses pembayaran, bukan Edit nota.')
  if(paymentOperation){
    if(!same(content(old),content(next))||old.status!==next.status)throw new Error('Operasi pembayaran tidak boleh mengubah isi atau status pesanan.')
    for(const payment of old.payments){const changed=next.payments.find(p=>p.id===payment.id);if(!changed)throw new Error('Data pembayaran berubah. Muat ulang.');if(!same(payment,changed)&&(payment.cancelled||!changed.cancelled||changed.amount!==payment.amount||changed.date!==payment.date||changed.method!==payment.method))throw new Error('Pembayaran historis tidak boleh ditimpa.')}
  }
  if (!same(content(old), content(next)) && !canEditTransaction(old)) throw new Error('Nota lunas atau dibatalkan tidak dapat diedit.')
  if (!old.draft && total(next) < paid(old)) throw new Error('Total nota tidak boleh lebih kecil dari pembayaran aktif.')
  if (old.status !== 'Dibatalkan' && next.status === 'Dibatalkan') assertCanCancelTransaction(old, next.cancellationReason)
  for (const event of old.history ?? []) if (!(next.history ?? []).some(e => same(e, event))) throw new Error('Riwayat sebelumnya harus dipertahankan.')
}
export function appendPayment(t: Transaction, request: AddPaymentRequest): Transaction {
  const p = request.payment, existing = t.payments.find(item => item.id === p.id)
  if (existing) { if (same(existing, p)) return structuredClone(t); throw new Error('ID pembayaran sudah dipakai.') }
  if (t.deletedAt || t.draft || t.status === 'Dibatalkan' || debt(t) <= 0) throw new Error('Nota ini tidak dapat menerima pembayaran.')
  if (!p.id || p.cancelled || !Number.isSafeInteger(p.amount) || p.amount <= 0 || p.amount > debt(t) || !['Tunai', 'Transfer'].includes(p.method) || Number.isNaN(Date.parse(p.date))) throw new Error('Nominal pembayaran harus Rupiah positif dan tidak melebihi sisa terbaru.')
  return { ...t, payments: [...t.payments, structuredClone(p)], history: [...(t.history ?? []), { id: p.id, date: new Date().toISOString(), type: 'pembayaran', description: `Pembayaran ${p.method}: Rp${p.amount.toLocaleString('id-ID')}` }] }
}
export function cancelPaymentRecord(t: Transaction, request: CancelPaymentRequest): Transaction {
  if (t.deletedAt || t.draft || t.status === 'Dibatalkan') throw new Error('Pembayaran nota ini tidak dapat dikoreksi.')
  const payment = t.payments.find(p => p.id === request.paymentId)
  if (!payment || payment.cancelled) throw new Error('Pembayaran tidak ditemukan atau sudah dibatalkan.')
  if (!(paymentCancellationReasons as readonly string[]).includes(request.reason) || (request.reason === 'Alasan lainnya' && !request.note?.trim())) throw new Error('Alasan pembatalan wajib diisi; Alasan lainnya memerlukan penjelasan.')
  const at = new Date().toISOString(), note = request.note?.trim()
  return { ...t, payments: t.payments.map(p => p.id === payment.id ? { ...p, cancelled: true, cancelledAt: at, cancellationReason: request.reason, ...(note ? { cancellationNote: note } : {}) } : p), history: [...(t.history ?? []), { id: crypto.randomUUID(), date: at, type: 'pembayaran-dibatalkan', description: `Pembayaran Rp${payment.amount.toLocaleString('id-ID')} dibatalkan. ${request.reason}${note ? ': ' + note : ''}` }] }
}
