import {feedback} from './feedback'
import { confirmDialog } from './appDialog'
import { invoke } from '@tauri-apps/api/core'
import { save } from '@tauri-apps/plugin-dialog'
import type { ReceiptDocument } from '../domain/receiptDocument'
import { createReceiptPdf } from './receiptPdf'

const safeFileName = (value: string) => Array.from(value.replace(/[<>:"/\\|?*]/g, '_')).filter(character => character.charCodeAt(0) >= 32).join('').replace(/[. ]+$/g, '') || 'Nota'
export const isAndroidNative = (native: boolean) => native && /Android/i.test(navigator.userAgent)

async function savePdf(document: ReceiptDocument, native: boolean): Promise<string> {
  const blob = await createReceiptPdf(document)
  if (!native) {
    const url = URL.createObjectURL(blob)
    const link = window.document.createElement('a')
    link.href = url
    link.download = `${safeFileName(document.invoiceNumber)}.pdf`
    link.click()
    URL.revokeObjectURL(url)
    return 'Unduhan PDF dimulai. Periksa folder Download.'
  }
  const path = await save({ defaultPath: `${safeFileName(document.invoiceNumber)}.pdf`, filters: [{ name: 'Dokumen PDF', extensions: ['pdf'] }] })
  if (!path) return 'Penyimpanan PDF dibatalkan.'
  const exists = await invoke<boolean>('exported_file_exists', { path })
  const overwrite = exists && await confirmDialog('Konfirmasi timpa PDF', 'File sudah ada. Apakah Anda ingin menggantinya?')
  if (exists && !overwrite) return 'PDF tidak disimpan karena file tidak ditimpa.'
  const bytes = new Uint8Array(await blob.arrayBuffer())
  await invoke('save_pdf_file', { path, bytes: Array.from(bytes), overwrite })
  if (isAndroidNative(native)) return 'PDF berhasil disimpan.'
  const shouldOpen = await confirmDialog('PDF tersimpan', 'PDF berhasil disimpan. Buka file sekarang?')
  if (shouldOpen) {try{await invoke('open_exported_file', { path })}catch{feedback.warning('PDF sudah tersimpan, tetapi belum dapat dibuka. Buka melalui folder penyimpanan.','pdf-open')}}
  return 'PDF berhasil disimpan.'
}

async function sharePdf(document: ReceiptDocument, native: boolean): Promise<string> {
  if (!isAndroidNative(native)) return 'Berbagi PDF tidak tersedia pada perangkat ini.'
  const bridge = (window as Window & { NotaCopyPrinting?: { sharePdf?: (encoded: string, name: string) => void } }).NotaCopyPrinting
  if (!bridge?.sharePdf && !navigator.share) return 'Berbagi PDF tidak tersedia pada perangkat ini.'
  const blob = await createReceiptPdf(document)
  if (bridge?.sharePdf) {
    const bytes = new Uint8Array(await blob.arrayBuffer())
    let binary = ''
    for (let start = 0; start < bytes.length; start += 0x8000) binary += String.fromCharCode(...bytes.slice(start, start + 0x8000))
    bridge.sharePdf(btoa(binary), `${safeFileName(document.invoiceNumber)}.pdf`)
    return 'Menu berbagi PDF diminta. Pilih aplikasi tujuan pada perangkat.'
  }
  const file = new File([await blob.arrayBuffer()], `${safeFileName(document.invoiceNumber)}.pdf`, { type: 'application/pdf' })
  if (!navigator.canShare?.({ files: [file] })) return 'Perangkat ini tidak mendukung berbagi PDF.'
  try {
    await navigator.share({ files: [file], title: `Nota ${document.invoiceNumber}`, text: 'Nota dari NotaCopy' })
    return 'Menu berbagi PDF ditutup.'
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return 'Berbagi PDF dibatalkan.'
    throw error
  }
}

export async function saveReceiptPdf(document:ReceiptDocument,native:boolean):Promise<string>{
 try{const message=await savePdf(document,native);if(message==='PDF berhasil disimpan.')feedback.success(message,'pdf');else feedback.info(message,'pdf');return message}
 catch(reason){feedback.error('PDF gagal disimpan. '+String(reason),'pdf');throw reason}
}
export async function shareReceiptPdf(document:ReceiptDocument,native:boolean):Promise<string>{
 try{const message=await sharePdf(document,native);if(/tidak tersedia|tidak mendukung/.test(message))feedback.warning(message,'pdf');else feedback.info(message,'pdf');return message}
 catch(reason){feedback.error('Menu berbagi PDF belum dapat dibuka. '+String(reason),'pdf');throw reason}
}
