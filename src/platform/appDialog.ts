export interface AppDialogRequest { id: number; title: string; message: string; mode: 'info' | 'confirm' | 'input'; confirmLabel: string; inputLabel?: string }
type Pending = { request: AppDialogRequest; resolve: (value: string | boolean | null) => void }
const listeners = new Set<() => void>()
const queue: Pending[] = []
let nextId = 0
export const subscribeDialog = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } }
export const currentDialog = () => queue[0]?.request ?? null
const emit = () => { for (const listener of listeners) listener() }
function request(mode: AppDialogRequest['mode'], title: string, message: string, confirmLabel: string, inputLabel?: string) {
  return new Promise<string | boolean | null>(resolve => { queue.push({ request: { id: ++nextId, title, message, mode, confirmLabel, inputLabel }, resolve }); emit() })
}
export function resolveDialog(id: number, value: string | boolean | null) {
  if (queue[0]?.request.id !== id) return
  queue.shift()!.resolve(value); emit()
}
export const confirmDialog = async (title: string, message: string, confirmLabel = 'Lanjutkan') => await request('confirm', title, message, confirmLabel) === true
export const notifyDialog = async (title: string, message: string) => { await request('info', title, message, 'Mengerti') }
export const inputDialog = async (title: string, inputLabel: string) => { const value = await request('input', title, '', 'Tambahkan', inputLabel); return typeof value === 'string' ? value : null }
