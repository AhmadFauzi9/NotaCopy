import type { Transaction } from './models'

export const isTrashed = (t: Transaction) => !!t.deletedAt
export const hasActivePayments = (t: Transaction) => t.payments.some(payment => !payment.cancelled)
export const isFinancialTransaction = (t: Transaction) => !t.draft && !isTrashed(t) && t.status !== 'Dibatalkan'
export function assertCanTrash(t: Transaction) {
  if (hasActivePayments(t)) throw new Error('Nota memiliki pembayaran aktif dan tidak dapat dipindahkan ke Tempat Sampah. Pengembalian uang nyata belum didukung.')
}
export function moveToTrash(t: Transaction, reason?: string): Transaction {
  assertCanTrash(t)
  if (isTrashed(t)) return structuredClone(t)
  if (!t.draft && !reason?.trim()) throw new Error('Alasan penghapusan nota final wajib diisi.')
  const date = new Date().toISOString()
  return { ...structuredClone(t), deletedAt: date, ...(reason?.trim() ? { deletionReason: reason.trim() } : {}), history: [...(t.history ?? []), { id: crypto.randomUUID(), date, type: 'dihapus', description: `Transaksi dipindahkan ke Tempat Sampah.${reason?.trim() ? ` Alasan: ${reason.trim()}` : ''}` }] }
}
export const canPurgeTransaction=(t:Transaction)=>!!t.draft&&!!t.deletedAt&&t.payments.length===0
export function assertCanPurge(t: Transaction) {
  if (!canPurgeTransaction(t)) throw new Error('Hapus permanen hanya untuk draft di Tempat Sampah tanpa riwayat pembayaran.')
}
export function restoreFromTrash(t: Transaction): Transaction {
  if (!isTrashed(t)) return structuredClone(t)
  const restored = structuredClone(t)
  delete restored.deletedAt
  delete restored.deletionReason
  restored.history = [...(t.history ?? []), { id: crypto.randomUUID(), date: new Date().toISOString(), type: 'dipulihkan', description: 'Transaksi dipulihkan dari Tempat Sampah.' }]
  return restored
}
