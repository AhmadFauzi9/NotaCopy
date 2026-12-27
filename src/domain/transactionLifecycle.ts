import type { Transaction } from './models'

export const isTrashed = (t: Transaction) => !!t.deletedAt
export const hasActivePayments = (t: Transaction) => t.payments.some(payment => !payment.cancelled)
export const isFinancialTransaction = (t: Transaction) => !t.draft && !isTrashed(t) && t.status !== 'Dibatalkan'
export function assertCanTrash(t: Transaction) {
  if (t.draft) throw new Error('Gunakan Hapus draft untuk nota draft.')
  if (hasActivePayments(t)) throw new Error('Batalkan pembayaran aktif terlebih dahulu.')
}
export function moveToTrash(t: Transaction, reason?: string): Transaction {
  assertCanTrash(t)
  if (isTrashed(t)) return structuredClone(t)
  const date = new Date().toISOString()
  return { ...structuredClone(t), deletedAt: date, ...(reason?.trim() ? { deletionReason: reason.trim() } : {}), history: [...(t.history ?? []), { id: crypto.randomUUID(), date, type: 'dihapus', description: `Transaksi dipindahkan ke Tempat Sampah.${reason?.trim() ? ` Alasan: ${reason.trim()}` : ''}` }] }
}
export function restoreFromTrash(t: Transaction): Transaction {
  if (!isTrashed(t)) return structuredClone(t)
  const restored = structuredClone(t)
  delete restored.deletedAt
  delete restored.deletionReason
  restored.history = [...(t.history ?? []), { id: crypto.randomUUID(), date: new Date().toISOString(), type: 'dipulihkan', description: 'Transaksi dipulihkan dari Tempat Sampah.' }]
  return restored
}
