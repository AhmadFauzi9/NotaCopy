import {ArrowLeft} from 'lucide-react'
import {ModalBackdrop} from '../../components/ui/modal-backdrop'
import { useRef, useState } from 'react'
import { useBackLayer } from '../../components/ui/useBackLayer'
import { Button } from '../../components/ui/button'
import { hasActivePayments } from '../../domain/transactionLifecycle'
import { total, paid } from '../../domain/calculations'
import type { Transaction } from '../../domain/models'
import { rupiah } from '../../lib/format'
import { useDemo } from '../../state/demo-context'

export function CancelTransactionDialog({ transaction, onClose }: { transaction: Transaction; onClose: () => void }) {
  const { transactions, save, error } = useDemo()
  const current = transactions.find(t => t.id === transaction.id) ?? transaction
  const [reason, setReason] = useState(''), [busy, setBusy] = useState(false)
  const lock = useRef(false), blocked = hasActivePayments(current) || !!current.deletedAt || current.status === 'Dibatalkan'
  useBackLayer(true, () => { if (!lock.current) onClose() })
  const commit = async () => {
    if (lock.current || blocked || !reason.trim()) return
    lock.current = true; setBusy(true)
    try { const at = new Date().toISOString(); if (await save({ ...current, status: 'Dibatalkan', cancellationReason: reason.trim(), cancelledAt: at, history: [...(current.history ?? []), { id: crypto.randomUUID(), date: at, type: 'dibatalkan', description: 'Nota dibatalkan. Alasan: ' + reason.trim() }] })) onClose() }
    finally { lock.current = false; setBusy(false) }
  }
  return <ModalBackdrop className="preview-overlay" onDismiss={()=>{if(!lock.current)onClose()}}><section className="preview-paper" role="dialog" aria-modal="true" aria-label="Batalkan nota">
    <header className="back-action-heading"><h2>Batalkan nota?</h2><Button variant="outline" className="header-back-icon" aria-label="Kembali" title="Kembali" disabled={busy} onClick={onClose}><ArrowLeft size={18}/></Button></header><p>{current.id} · {current.customer}</p><p>Total {rupiah(total(current))} · Pembayaran aktif {rupiah(paid(current))}</p>
    {blocked ? <p role="alert">Nota ini tidak dapat dibatalkan karena memiliki pembayaran aktif atau sudah tidak aktif. Pengembalian dana nyata belum didukung. Jangan membatalkan pembayaran yang benar-benar diterima hanya untuk melewati aturan ini.</p> : <><p>Nota tetap menjadi arsip, tidak masuk tagihan aktif atau laporan. Tindakan ini tidak dapat diaktifkan kembali.</p><label className="field"><span>Alasan pembatalan (wajib)</span><textarea value={reason} maxLength={2000} onChange={e => setReason(e.target.value)} /></label></>}
    {error && <p role="alert" className="form-error">{error}</p>}<div className="invoice-actions">{!blocked && <Button disabled={busy || !reason.trim()} onClick={() => void commit()}>{busy ? 'Menyimpan...' : 'Batalkan nota'}</Button>}</div>
  </section></ModalBackdrop>
}
