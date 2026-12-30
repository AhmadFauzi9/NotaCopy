import {DialogBackdrop} from './modal-backdrop'
import {useBackLayer} from './useBackLayer'
import { useState, useSyncExternalStore } from 'react'
import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { currentDialog, resolveDialog, subscribeDialog, type AppDialogRequest } from '../../platform/appDialog'
import { Button } from './button'

function DialogContent({ request }: { request: AppDialogRequest }) {
  const [value, setValue] = useState('')
  const finish = (result: string | boolean | null) => resolveDialog(request.id, result)
  useBackLayer(true,()=>finish(null))
  return <AlertDialog.Root open onOpenChange={open => { if (!open) finish(null) }}><AlertDialog.Portal>
    <DialogBackdrop className="dialog-overlay" onDismiss={()=>finish(null)}/>
    <AlertDialog.Content className="dialog-content app-message-dialog" onEscapeKeyDown={() => finish(null)}>
      <AlertDialog.Title className="text-lg font-semibold">{request.title}</AlertDialog.Title>
      <AlertDialog.Description className="text-sm leading-6 text-slate-600">{request.message || 'Isi nama di bawah untuk menambahkan ukuran kertas.'}</AlertDialog.Description>
      <form onSubmit={event => { event.preventDefault(); if (request.mode !== 'input' || value.trim()) finish(request.mode === 'input' ? value.trim() : true) }}>
        {request.mode === 'input' && <label className="field"><span>{request.inputLabel}</span><input autoFocus maxLength={100} value={value} onChange={event => setValue(event.target.value)}/></label>}
        <div className="app-message-actions">{request.mode !== 'info' && <Button type="button" variant="outline" onClick={() => finish(null)}>Batal</Button>}<Button type="submit" disabled={request.mode === 'input' && !value.trim()}>{request.confirmLabel}</Button></div>
      </form>
    </AlertDialog.Content>
  </AlertDialog.Portal></AlertDialog.Root>
}
export function AppDialogHost() {
  const request = useSyncExternalStore(subscribeDialog, currentDialog, () => null)
  return request ? <DialogContent key={request.id} request={request}/> : null
}
