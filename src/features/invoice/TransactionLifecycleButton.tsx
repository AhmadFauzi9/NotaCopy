import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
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
  const navigate = useNavigate()
  const label = action === 'trash' ? 'Hapus transaksi' : action === 'restore' ? 'Pulihkan transaksi' : 'Hapus permanen'
  const blocked = action !== 'restore' && hasActivePayments(current)
  const commit = async () => {
    if (saving.current || blocked || (action === 'purge' && text !== current.id)) return
    saving.current = true; setBusy(true)
    try {
      const ok = action === 'trash' ? await moveToTrash(current.id, text) : action === 'restore' ? await restoreFromTrash(current.id) : await purgeFromTrash(current.id, text)
      if (ok) { setOpen(false); setText(''); onDone?.(); onClose?.() }
    } finally { saving.current = false; setBusy(false) }
  }
  return <>{!dialogOnly && <button className={action === 'restore' ? 'action-detail' : 'action-danger'} aria-label={label} title={label} onClick={() => { setOpen(true); setStep(1); setText('') }}>{action === 'restore' ? <RotateCcw size={16}/> : <Trash2 size={16}/>}</button>}
    {open && createPortal(<div className="preview-overlay" onClick={e => e.stopPropagation()}><section className="preview-paper" role="dialog" aria-modal="true" aria-label={label}>
      <h2>{label}?</h2><p className="my-3 font-semibold break-all">{current.id}</p>
      {blocked ? <><p>Batalkan pembayaran aktif terlebih dahulu. Pembayaran tidak dibatalkan otomatis.</p><Button className="mt-4" onClick={() => navigate('/pembayaran', { state: { transactionId: current.id } })}>Buka riwayat pembayaran</Button></> : <>
        <p>{action === 'trash' ? 'Nota masuk Tempat Sampah dan tidak dihitung dalam laporan atau piutang. Anda dapat memulihkannya.' : action === 'restore' ? 'Nota kembali dengan status dan tanggal semula. Piutang dan laporan periode terkait akan dihitung kembali.' : 'Rincian nota, item, pembayaran yang dibatalkan dan histori akan hilang. Nomor nota tetap dicadangkan. Cadangan lama tidak ikut dihapus.'}</p>
        {action === 'trash' && <label className="field mt-4"><span>Alasan (opsional)</span><input maxLength={2000} value={text} onChange={e => setText(e.target.value)}/></label>}
        {action === 'purge' && step === 2 && <label className="field mt-4"><span>Ketik nomor nota untuk menghapus permanen</span><input autoComplete="off" value={text} onChange={e => setText(e.target.value)}/></label>}
        {error && <p role="alert" className="form-error mt-3">{error}</p>}
      </>}
      <div className="invoice-actions mt-4"><Button variant="outline" disabled={busy} onClick={() => { setOpen(false); onClose?.() }}>Batal</Button>{!blocked && (action === 'purge' && step === 1 ? <Button onClick={() => setStep(2)}>Lanjutkan</Button> : <Button disabled={busy || (action === 'purge' && text !== current.id)} onClick={() => void commit()}>{busy ? 'Menyimpan…' : label}</Button>)}</div>
    </section></div>, document.body)}
  </>
}
