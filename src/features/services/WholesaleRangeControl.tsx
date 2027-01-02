import {DialogBackdrop} from '../../components/ui/modal-backdrop'
import {useBackLayer} from '../../components/ui/useBackLayer'
import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { useState } from 'react'
import { Button } from '../../components/ui/button'
import { NumberInput } from '../../components/ui/number-input'

/** Editor ringkas ponsel; perubahan tetap masuk ke draft rentang yang sama. */
export function WholesaleRangeControl({ minimum, maximum, last, index, onChange }: {
  minimum: number; maximum: number | null | undefined; last: boolean; index: number
  onChange: (minimum: number, maximum: number | null) => void
}) {
  const [open, setOpen] = useState(false)
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [unlimited, setUnlimited] = useState(false)
  const [error, setError] = useState('')
  const label = Number.isFinite(minimum) ? String(minimum) : '…'
  const summary = maximum === null && last ? `${label}+` : `${label}–${Number.isFinite(maximum) ? maximum : '…'}`
  const changeOpen = (value: boolean) => {
    if (value) {
      setStart(Number.isFinite(minimum) ? String(minimum) : '')
      setEnd(Number.isFinite(maximum) ? String(maximum) : '')
      setUnlimited(maximum === null && last)
      setError('')
    }
    setOpen(value)
  }
  useBackLayer(open,()=>changeOpen(false))
  const apply = () => {
    const min = Number(start), max = Number(end)
    if (!start.trim() || !Number.isSafeInteger(min) || min < 1) { setError('Isi jumlah awal minimal 1.'); return }
    if (!unlimited && (!end.trim() || !Number.isSafeInteger(max) || max < min)) { setError('Batas akhir harus sama atau lebih besar dari awal.'); return }
    onChange(min, unlimited ? null : max)
    setOpen(false)
  }
  return <AlertDialog.Root open={open} onOpenChange={changeOpen}>
    <AlertDialog.Trigger asChild><button data-action="edit" type="button" className="pricing-range-summary" aria-label={`Ubah rentang ${index + 1}: ${summary}`} title="Ketuk untuk mengubah rentang"><span>{summary}</span>{maximum === null && last && <small>Tanpa batas</small>}</button></AlertDialog.Trigger>
    <AlertDialog.Portal><DialogBackdrop className="dialog-overlay pricing-range-overlay" onDismiss={()=>changeOpen(false)}/><AlertDialog.Content className="dialog-content pricing-range-dialog" onEscapeKeyDown={event=>{event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();changeOpen(false)}}>
      <AlertDialog.Title>Ubah rentang</AlertDialog.Title>
      <AlertDialog.Description>Atur jumlah awal dan akhir untuk rentang ini.</AlertDialog.Description>
      <div className="pricing-range-dialog-fields">
        <label className="field"><span>Mulai kuantitas</span><NumberInput aria-label="Mulai rentang" min="1" step="1" value={start} onChange={e=>setStart(e.target.value)}/></label>
        <label className="field"><span>Sampai kuantitas</span><NumberInput aria-label="Sampai rentang" min="1" step="1" value={end} disabled={unlimited} onChange={e=>setEnd(e.target.value)}/></label>
      </div>
      {last && <label className="pricing-range-dialog-unlimited"><input type="checkbox" checked={unlimited} onChange={e=>setUnlimited(e.target.checked)}/>Tanpa batas maksimum</label>}
      {error && <p role="alert" className="form-error">{error}</p>}
      <div className="pricing-range-dialog-actions"><AlertDialog.Cancel asChild><Button variant="outline">Batal</Button></AlertDialog.Cancel><Button onClick={apply}>Gunakan rentang</Button></div>
    </AlertDialog.Content></AlertDialog.Portal>
  </AlertDialog.Root>
}
