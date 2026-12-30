import {ModalBackdrop} from '../../components/ui/modal-backdrop'
import {paid,total} from '../../domain/calculations'
import {rupiah} from '../../lib/format'
import {useBackLayer} from '../../components/ui/useBackLayer'
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { RotateCcw, Trash2 } from 'lucide-react'
import type { Transaction } from '../../domain/models'
import { hasActivePayments } from '../../domain/transactionLifecycle'
import { useDemo } from '../../state/demo-context'
import { Button } from '../../components/ui/button'

export function TransactionLifecycleButton({ transaction, action, onDone, dialogOnly = false, onClose }: { transaction: Transaction; action: 'trash' | 'restore' | 'purge'; onDone?: () => void; dialogOnly?: boolean; onClose?: () => void }) {
  const { transactions, moveToTrash, restoreFromTrash, purgeFromTrash, error } = useDemo()
  const current = transactions.find(t => t.id === transaction.id) ?? transaction
  const [open, setOpen] = useState(dialogOnly)
  const [step, setStep] = useState(1)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const saving = useRef(false)
  const label = action === 'trash' ? 'Pindahkan ke Tempat Sampah' : action === 'restore' ? 'Pulihkan transaksi' : 'Hapus permanen'
  const blocked = action !== 'restore' && (hasActivePayments(current)||(action==='purge'&&(!current.draft||current.payments.length>0)))
  useBackLayer(open,()=>{if(!busy){setOpen(false);onClose?.()}})
  const commit = async () => {
    if (saving.current || blocked || (action === 'purge' && text !== current.id)) return
    saving.current = true; setBusy(true)
    try {
      const ok = action === 'trash' ? await moveToTrash(current.id, text) : action === 'restore' ? await restoreFromTrash(current.id) : await purgeFromTrash(current.id, text)
      if (ok) { setOpen(false); setText(''); onDone?.(); onClose?.() }
    } finally { saving.current = false; setBusy(false) }
  }
  return <>{!dialogOnly && <button data-action="destructive" className={action === 'restore' ? 'action-detail' : 'action-danger'} aria-label={label} title={label} onClick={() => { setOpen(true); setStep(1); setText('') }}>{action === 'restore' ? <RotateCcw size={16}/> : <Trash2 size={16}/>}</button>}
    {open && createPortal(<ModalBackdrop className="preview-overlay" onDismiss={()=>{if(!saving.current){setOpen(false);onClose?.()}}}><section className="preview-paper" role="dialog" aria-modal="true" aria-label={label}>
      <h2>{label}?</h2><p>{current.customer} ? Total {rupiah(total(current))} ? Pembayaran aktif {rupiah(paid(current))}</p><p className="my-3 font-semibold break-all">{current.id}</p>
      {blocked ? <p>Nota dengan pembayaran aktif tidak boleh dihapus. Hapus permanen hanya tersedia untuk draft tanpa riwayat pembayaran. Pengembalian dana nyata belum didukung.</p> : <>
        <p>{action === 'trash' ? 'Nota masuk Tempat Sampah dan tidak dihitung dalam laporan atau piutang. Anda dapat memulihkannya.' : action === 'restore' ? 'Nota kembali dengan status dan tanggal semula. Piutang dan laporan periode terkait akan dihitung kembali.' : 'Draft ini akan dihapus permanen. Penanda penghapusan disimpan agar backup lama tidak menghidupkannya kembali.'}</p>
        {action === 'trash' && <label className="field mt-4"><span>Alasan {current.draft?'(opsional)':'(wajib)'}</span><input maxLength={2000} value={text} onChange={e => setText(e.target.value)}/></label>}
        {action === 'purge' && step === 2 && <label className="field mt-4"><span>Ketik nomor nota untuk menghapus permanen</span><input autoComplete="off" value={text} onChange={e => setText(e.target.value)}/></label>}
        {error && <p role="alert" className="form-error mt-3">{error}</p>}
      </>}
      <div className="invoice-actions mt-4"><Button variant="outline" disabled={busy} onClick={() => { setOpen(false); onClose?.() }}>Batal</Button>{!blocked && (action === 'purge' && step === 1 ? <Button onClick={() => setStep(2)}>Lanjutkan</Button> : <Button disabled={busy || (action==='trash'&&!current.draft&&!text.trim()) || (action === 'purge' && text !== current.id)} onClick={() => void commit()}>{busy ? 'Menyimpan…' : label}</Button>)}</div>
    </section></ModalBackdrop>, document.body)}
  </>
}
