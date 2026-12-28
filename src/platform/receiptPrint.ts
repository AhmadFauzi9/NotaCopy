import { isTauri } from '@tauri-apps/api/core'
import { notifyDialog } from './appDialog'
import {feedback} from './feedback'

export function printReceipt(): void {
  if (isTauri() && /Android/i.test(navigator.userAgent)) {
    const bridge = (window as Window & { NotaCopyPrinting?: { requestPrint(): void } }).NotaCopyPrinting
    if (bridge) {try{bridge.requestPrint();feedback.info('Permintaan cetak dibuka. Pilih printer pada perangkat.','print')}catch{feedback.error('Menu cetak belum dapat dibuka. Coba simpan PDF.','print')}}
    else void notifyDialog('Cetak belum tersedia', 'Simpan PDF untuk mencetak nota.')
    return
  }
  try{window.print();feedback.info('Dialog cetak selesai. Periksa hasil pada printer atau file PDF.','print')}catch{feedback.error('Dialog cetak belum dapat dibuka. Coba simpan PDF.','print')}
}
