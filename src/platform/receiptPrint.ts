import { isTauri } from '@tauri-apps/api/core'
import { notifyDialog } from './appDialog'

export function printReceipt(): void {
  if (isTauri() && /Android/i.test(navigator.userAgent)) {
    const bridge = (window as Window & { NotaCopyPrinting?: { requestPrint(): void } }).NotaCopyPrinting
    if (bridge) bridge.requestPrint()
    else void notifyDialog('Cetak belum tersedia', 'Simpan PDF untuk mencetak nota.')
    return
  }
  window.print()
}
