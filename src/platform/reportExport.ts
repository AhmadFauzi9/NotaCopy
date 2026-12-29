import { invoke } from '@tauri-apps/api/core'
import { save } from '@tauri-apps/plugin-dialog'
import { confirmDialog } from './appDialog'
export async function exportReportCsv(csv: string, native: boolean) {
  const name = 'NotaCopy_Laporan_' + new Date().toISOString().slice(0, 19).replaceAll(':', '-') + '.csv'
  if (!native) {
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.click(); URL.revokeObjectURL(url)
    return 'Unduhan laporan CSV dimulai.'
  }
  const path = await save({ defaultPath: name, filters: [{ name: 'Laporan CSV', extensions: ['csv'] }] })
  if (!path) return 'Ekspor laporan dibatalkan.'
  const exists = await invoke<boolean>('exported_file_exists', { path })
  if (exists && !await confirmDialog('Timpa laporan?', 'File sudah ada. Ganti dengan laporan ini?')) return 'Ekspor laporan dibatalkan.'
  await invoke('save_report_csv', { path, text: csv, overwrite: exists })
  return 'Laporan CSV berhasil disimpan.'
}
