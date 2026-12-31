import {invoiceActions} from './invoiceActions'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {Copy,Pencil,Pin,PinOff,Printer,RotateCcw,Trash2,XCircle,Download,Share2,FileText,Wallet,History} from 'lucide-react'
import type { Transaction } from '../../domain/models'
import { ActionMenu, type ActionMenuItem } from '../../components/ui/action-menu'
import { TransactionLifecycleButton } from './TransactionLifecycleButton'
import { transactionLabel } from '../../lib/format'
import { paid } from '../../domain/calculations'
import { PaymentDialog } from '../payments/PaymentDialog'

export function InvoiceActionMenu({ transaction: t, paymentHistory, mobileDirectActions=false, cardPaymentActions=false, detail, edit, print, pdf,share, pin, duplicate, cancel, deleteDraft }: { cardPaymentActions?:boolean; mobileDirectActions?:boolean; paymentHistory?:()=>void; transaction: Transaction; detail: () => void; edit: () => void; print: () => void; pdf:()=>void;share?:()=>void; pin: () => void; duplicate: () => void; cancel: () => void; deleteDraft: () => void }) {
  const [lifecycle, setLifecycle] = useState<'trash' | 'restore' | 'purge' | null>(null)
  const [mobile,setMobile]=useState(()=>window.matchMedia('(max-width:1023px)').matches)
  const [paymentOpen,setPaymentOpen]=useState(false)
  const closePayment=()=>{setPaymentOpen(false);requestAnimationFrame(()=>document.querySelector<HTMLButtonElement>(`tr[data-transaction-id="${CSS.escape(t.id)}"] .transaction-menu-trigger`)?.focus({preventScroll:true}))}
  useEffect(()=>{
    const query=window.matchMedia('(max-width:1023px)')
    const update=()=>setMobile(query.matches)
    update();query.addEventListener('change',update)
    return()=>query.removeEventListener('change',update)
  },[])
  const rules=invoiceActions(t)
  const items: ActionMenuItem[] = []
  if(paymentHistory)items.push({label:'Riwayat pembayaran',icon:<History size={16}/>,action:paymentHistory})
  if(mobile&&!mobileDirectActions&&!cardPaymentActions)items.push({label:'Detail nota',icon:<FileText size={16}/>,action:detail})
  if(t.deletedAt){items.push({label:'Pulihkan transaksi',icon:<RotateCcw size={16}/>,action:()=>setLifecycle('restore')});if(rules.purge){items.push({label:'Hapus permanen',icon:<Trash2 size={16}/>,action:()=>setLifecycle('purge'),danger:true,separator:true})}}
  else {
    if(mobile&&!mobileDirectActions&&!cardPaymentActions&&rules.payable)items.push({label:paid(t)>0?'Lunasi':'Bayar',icon:<Wallet size={16}/>,action:()=>setPaymentOpen(true)})
    if(mobile&&!mobileDirectActions&&rules.directPrint)items.push({label:'Cetak nota',icon:<Printer size={16}/>,action:print})
    if(rules.edit)items.push({label:t.draft?'Lanjutkan draft':'Edit nota',icon:<Pencil size={16}/>,action:edit})
    if(rules.menuPrint)items.push({label:t.draft?'Cetak draft':'Cetak ulang nota',icon:<Printer size={16}/>,action:print})
    if(rules.document)items.push({label:'Simpan PDF',icon:<Download size={16}/>,action:pdf})
    if(rules.document&&share)items.push({label:'Bagikan PDF',icon:<Share2 size={16}/>,action:share})
    items.push({ label: t.pinned ? 'Lepas sematan' : 'Sematkan', icon: t.pinned ? <PinOff size={16}/> : <Pin size={16}/>, action: pin }, { label: 'Duplikat nota', icon: <Copy size={16}/>, action: duplicate })
    if (rules.cancel) items.push({ label: 'Batalkan nota', icon: <XCircle size={16}/>, action: cancel, separator: true, danger: true })
    if(rules.trash)items.push({ label: 'Buang ke Sampah', icon: <Trash2 size={16}/>, action: t.draft ? deleteDraft : () => setLifecycle('trash'), separator: true, danger: true })
  }
  return <><ActionMenu label={`Tindakan ${transactionLabel(t)}`} items={items}/>{paymentOpen&&createPortal(<PaymentDialog transactionId={t.id} onClose={closePayment}/>,document.body)}{lifecycle && <TransactionLifecycleButton transaction={t} action={lifecycle} dialogOnly onClose={() => setLifecycle(null)}/>}</>
}
