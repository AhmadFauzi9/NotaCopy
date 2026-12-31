import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, FileText, Trash2, CircleX, Wallet } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { debt, paid } from '../../domain/calculations'
import { isFinancialTransaction } from '../../domain/transactionLifecycle'
import { useDemo } from '../../state/demo-context'
import { PaymentDialog } from './PaymentDialog'

/** Pintasan saja: penyimpanan dan validasi tetap memakai form Pembayaran & Piutang. */
export function PaymentShortcut({ transactionId, className, label:fixedLabel, showSettled=false, showDraft=false, showDeleted=false, showCancelled=false }: { transactionId: string; className?: string; label?:'Bayar'; showSettled?:boolean; showDraft?:boolean; showDeleted?:boolean; showCancelled?:boolean }) {
  const { transactions } = useDemo()
  const transaction = transactions.find(t => t.id === transactionId)
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const eligible = !!transaction && isFinancialTransaction(transaction) && debt(transaction) > 0
  const settled=showSettled&&!!transaction&&isFinancialTransaction(transaction)&&debt(transaction)===0
  const draft=showDraft&&!!transaction?.draft&&!transaction.deletedAt
  const deleted=showDeleted&&!!transaction?.deletedAt
  const cancelled=showCancelled&&transaction?.status==='Dibatalkan'&&!transaction.deletedAt&&!transaction.draft
  if (!eligible && !open && !settled && !draft && !deleted && !cancelled) return null
  const label = fixedLabel??(transaction && paid(transaction) > 0 ? 'Lunasi' : 'Bayar')
  const close = () => { setOpen(false); requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true })) }
  return <>
    {cancelled&&<Button type="button" disabled intent="destructive" className={`payment-cancelled ${className??''}`} aria-label={`Batal nota ${transactionId}`}><CircleX size={16}/>Batal</Button>}
    {deleted&&<Button type="button" disabled intent="destructive" className={`payment-deleted ${className??''}`} aria-label={`Dihapus nota ${transactionId}`}><Trash2 size={16}/>Dihapus</Button>}
    {draft&&<Button type="button" disabled intent="information" className={`payment-draft ${className??''}`} aria-label={`Draft nota ${transactionId}`}><FileText size={16}/>Draft</Button>}
    {settled&&<Button type="button" disabled intent="payment" className={`payment-settled ${className??''}`} aria-label={`Lunas nota ${transactionId}`}><Check size={16}/>Lunas</Button>}
    {eligible && <Button ref={trigger} type="button" variant="outline" intent="payment" emphasis="primary" className={`payment-shortcut ${className ?? ''}`} aria-label={`${label} nota ${transactionId}`} onClick={event => { event.stopPropagation(); setOpen(true) }}><Wallet size={16}/>{label}</Button>}
    {open && createPortal(<PaymentDialog transactionId={transactionId} onClose={close}/>, document.body)}
  </>
}
