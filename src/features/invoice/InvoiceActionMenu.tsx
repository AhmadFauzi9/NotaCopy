import {canEditTransaction} from '../../domain/transactionPolicy'
import {canPurgeTransaction} from '../../domain/transactionLifecycle'
import { useState } from 'react'
import { Copy, Eye, Pencil, Pin, PinOff, Printer, RotateCcw, Trash2, XCircle } from 'lucide-react'
import type { Transaction } from '../../domain/models'
import { ActionMenu, type ActionMenuItem } from '../../components/ui/action-menu'
import { TransactionLifecycleButton } from './TransactionLifecycleButton'
import { transactionLabel } from '../../lib/format'

export function InvoiceActionMenu({ transaction: t, detail, edit, print, pin, duplicate, cancel, deleteDraft }: { transaction: Transaction; detail: () => void; edit: () => void; print: () => void; pin: () => void; duplicate: () => void; cancel: () => void; deleteDraft: () => void }) {
  const [lifecycle, setLifecycle] = useState<'trash' | 'restore' | 'purge' | null>(null)
  const items: ActionMenuItem[] = [{ label: 'Lihat detail', icon: <Eye size={16}/>, action: detail }]
  if(t.deletedAt){items.push({label:'Pulihkan transaksi',icon:<RotateCcw size={16}/>,action:()=>setLifecycle('restore')});if(canPurgeTransaction(t)){items.push({label:'Hapus permanen',icon:<Trash2 size={16}/>,action:()=>setLifecycle('purge'),danger:true,separator:true})}}
  else {
    if(canEditTransaction(t))items.push({label:'Edit nota',icon:<Pencil size={16}/>,action:edit})
    items.push({ label: t.draft ? 'Cetak draft' : 'Cetak ulang nota', icon: <Printer size={16}/>, action: print }, { label: t.pinned ? 'Lepas sematan' : 'Sematkan', icon: t.pinned ? <PinOff size={16}/> : <Pin size={16}/>, action: pin }, { label: 'Duplikat nota', icon: <Copy size={16}/>, action: duplicate })
    if (!t.draft && t.status !== 'Dibatalkan') items.push({ label: 'Batalkan transaksi', icon: <XCircle size={16}/>, action: cancel, separator: true, danger: true })
    items.push({ label: 'Buang ke Sampah', icon: <Trash2 size={16}/>, action: t.draft ? deleteDraft : () => setLifecycle('trash'), separator: true, danger: true })
  }
  return <><ActionMenu label={`Tindakan ${transactionLabel(t)}`} items={items}/>{lifecycle && <TransactionLifecycleButton transaction={t} action={lifecycle} dialogOnly onClose={() => setLifecycle(null)}/>}</>
}
