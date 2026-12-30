import {DialogBackdrop} from './modal-backdrop'
import {useState} from 'react'
import {useBackLayer} from './useBackLayer'
import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { RotateCcw } from 'lucide-react'
import { Button } from './button'
export function ConfirmReset({ onConfirm }: { onConfirm: () => void }) {
  const [open,setOpen]=useState(false)
  useBackLayer(open,()=>setOpen(false))
  return <AlertDialog.Root open={open} onOpenChange={setOpen}><AlertDialog.Trigger asChild><Button variant="outline"><RotateCcw size={15} />Reset data demo</Button></AlertDialog.Trigger><AlertDialog.Portal><DialogBackdrop className="dialog-overlay" onDismiss={()=>setOpen(false)}/><AlertDialog.Content className="dialog-content"><AlertDialog.Title className="text-xl font-semibold">Reset data demo?</AlertDialog.Title><AlertDialog.Description className="my-4 text-sm text-slate-500">Data dalam memori akan dikembalikan ke contoh awal. Tindakan ini hanya berlaku untuk prototype.</AlertDialog.Description><div className="modal-action-grid flex justify-end gap-2"><AlertDialog.Cancel asChild><Button variant="outline">Batal</Button></AlertDialog.Cancel><AlertDialog.Action asChild><Button onClick={onConfirm}>Ya, reset demo</Button></AlertDialog.Action></div></AlertDialog.Content></AlertDialog.Portal></AlertDialog.Root>
}
