import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Wallet } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { debt, paid } from '../../domain/calculations'
import { isFinancialTransaction } from '../../domain/transactionLifecycle'
import { useDemo } from '../../state/demo-context'
import { PaymentDialog } from './PaymentDialog'

/** Pintasan saja: penyimpanan dan validasi tetap memakai form Pembayaran & Piutang. */
export function PaymentShortcut({ transactionId, className }: { transactionId: string; className?: string }) {
  const { transactions } = useDemo()
  const transaction = transactions.find(t => t.id === transactionId)
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const eligible = !!transaction && isFinancialTransaction(transaction) && debt(transaction) > 0
  if (!eligible && !open) return null
  const label = transaction && paid(transaction) > 0 ? 'Lunasi' : 'Bayar'
  const close = () => { setOpen(false); requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true })) }
  return <>
    {eligible && <Button ref={trigger} type="button" variant="outline" intent="payment" emphasis="primary" className={`payment-shortcut ${className ?? ''}`} aria-label={`${label} nota ${transactionId}`} onClick={event => { event.stopPropagation(); setOpen(true) }}><Wallet size={16}/>{label}</Button>}
    {open && createPortal(<PaymentDialog transactionId={transactionId} onClose={close}/>, document.body)}
  </>
}
