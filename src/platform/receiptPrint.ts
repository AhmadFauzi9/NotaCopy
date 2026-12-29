import type {AppPreferences} from '../domain/models'
import {getPrintPreferences,printWindowsReceipt} from './windowsPrinter'
import {confirmDialog} from './appDialog'
import { isTauri } from '@tauri-apps/api/core'
import { notifyDialog } from './appDialog'
import {feedback} from './feedback'

export function printReceipt(preferences:AppPreferences|undefined=getPrintPreferences()): void {
  if(isTauri()&&!/Android/i.test(navigator.userAgent)&&preferences?.printerPreference==='Printer Windows'){
    const name=preferences.printerName??''
    void (async()=>{if(!await confirmDialog('Cetak nota',name?'Cetak ke '+name+'?':'Cetak ke printer default Windows?','Cetak'))return;feedback.pending('Mengirim nota ke printer.','print');try{await printWindowsReceipt(name);feedback.success('Nota telah dikirim ke printer. Periksa hasil cetaknya.','print')}catch(reason){feedback.error('Cetak gagal: '+String(reason),'print')}})()
    return
  }
  if (isTauri() && /Android/i.test(navigator.userAgent)) {
    const bridge = (window as Window & { NotaCopyPrinting?: { requestPrint(): void } }).NotaCopyPrinting
    if (bridge) {try{bridge.requestPrint();feedback.info('Permintaan cetak dibuka. Pilih printer pada perangkat.','print')}catch{feedback.error('Menu cetak belum dapat dibuka. Coba simpan PDF.','print')}}
    else void notifyDialog('Cetak belum tersedia', 'Simpan PDF untuk mencetak nota.')
    return
  }
  try{window.print();feedback.info('Dialog cetak selesai. Periksa hasil pada printer atau file PDF.','print')}catch{feedback.error('Dialog cetak belum dapat dibuka. Coba simpan PDF.','print')}
}
