import { AppSelect } from '../../components/ui/app-select'
import { confirmDialog } from '../../platform/appDialog'
import { useCallback, useEffect, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { open, save } from '@tauri-apps/plugin-dialog'
import { AlertCircle, CheckCircle2, Clock3, FolderOpen, HardDriveDownload, RotateCcw } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { useDemo } from '../../state/demo-context'
import { dateTime } from '../../lib/format'

type BackupConfig = {
  directory: string | null
  schedule: 'off' | 'daily' | 'weekly'
  retention: number
  lastAutomaticAt?: number | null
  lastBackup?: { path?: string; bytes?: number; createdAtUnix?: number; kind?: string; message?: string } | null
}
type BackupItem = { path: string; name: string; bytes: number; modifiedAtUnix: number | null; automatic: boolean; safety: boolean; valid: boolean }

const defaultConfig: BackupConfig = { directory: null, schedule: 'off', retention: 7, lastAutomaticAt: null, lastBackup: null }
const dateLabel = (seconds?: number | null) => seconds ? dateTime(new Date(seconds * 1000).toISOString()) : 'Belum ada'
const sizeLabel = (bytes: number) => bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`

export function BackupPage() {
  const { native, reportError } = useDemo()
  const android = native && /Android/i.test(navigator.userAgent)
  const [config, setConfig] = useState<BackupConfig>(defaultConfig)
  const [items, setItems] = useState<BackupItem[]>([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async () => {
    if (!native) return
    const next = await invoke<BackupConfig>('load_backup_config')
    const backups = await invoke<BackupItem[]>('list_local_backups')
    setConfig(next)
    setItems(backups)
  }, [native])
  useEffect(() => {
    if (!native) return
    let active = true
    void Promise.all([invoke<BackupConfig>('load_backup_config'), invoke<BackupItem[]>('list_local_backups')])
      .then(([next, backups]) => { if (active) { setConfig(next); setItems(backups) } })
      .catch(reason => reportError(`Data cadangan gagal dimuat: ${String(reason)}`))
    return () => { active = false }
  }, [native, reportError])

  const saveConfig = async (next: BackupConfig) => {
    if (!native) return
    setBusy(true); setError(''); setMessage('')
    try {
      const saved = await invoke<BackupConfig>('save_backup_config', { config: next })
      setConfig(current => ({ ...current, ...saved }))
      setMessage('Pengaturan cadangan tersimpan.')
      await refresh()
    } catch (reason) { setError(`Pengaturan gagal disimpan: ${String(reason)}`) }
    finally { setBusy(false) }
  }

  const chooseDirectory = async () => {
    if (!native) return
    const selected = await open({ directory: true, multiple: false, title: 'Pilih folder cadangan' })
    if (typeof selected === 'string') await saveConfig({ ...config, directory: selected })
  }

  const createBackup = async () => {
    if (!native) return
    const date = new Date().toISOString().slice(0, 10)
    const extension = android ? 'notacopy' : 'sqlite'
    const path = await save({ title: 'Simpan cadangan NotaCopy', defaultPath: `NotaCopy-cadangan-${date}.${extension}`, filters: [{ name: 'Cadangan NotaCopy', extensions: [extension] }] })
    if (!path) return
    setBusy(true); setError(''); setMessage('')
    try {
      const result = await invoke<{ path: string; bytes: number; createdAtUnix: number }>('create_local_backup', { path })
      setMessage(`Cadangan berhasil dibuat (${sizeLabel(result.bytes)}).`)
      await refresh()
    } catch (reason) { setError(`Cadangan gagal dibuat: ${String(reason)}`) }
    finally { setBusy(false) }
  }

  const restoreBackup = async () => {
    if (!native) return
    const extension = android ? 'notacopy' : 'sqlite'
    const selected = await open({ multiple: false, title: 'Pilih file cadangan', filters: [{ name: 'Cadangan NotaCopy', extensions: [extension] }] })
    if (typeof selected !== 'string') return
    const confirmed = await confirmDialog('Pulihkan data', 'Data saat ini diganti isi cadangan; nota yang dahulu dihapus bisa kembali. Reservasi nomor nota tetap dipertahankan dan cadangan pengaman dibuat terlebih dahulu. Lanjutkan?')
    if (!confirmed) return
    setBusy(true); setError(''); setMessage('')
    try {
      const result = await invoke<{ restored: boolean; safetyBackup: string }>('restore_local_backup', { path: selected })
      setMessage(`Data berhasil dipulihkan. Cadangan pengaman: ${result.safetyBackup}`)
      await refresh()
      window.location.reload()
    } catch (reason) { setError(`Pemulihan gagal: ${String(reason)}`) }
    finally { setBusy(false) }
  }

  return <main className="settings-detail-content backup-settings">
    <h3>Cadangan data</h3>
    <p>{!native ? 'Lihat pengaturan cadangan yang tersedia di aplikasi NotaCopy.' : android ? 'Cadangan otomatis tersimpan di penyimpanan aplikasi. Cadangkan sekarang untuk mengekspor file ke lokasi pilihan Android.' : 'Simpan salinan data NotaCopy di folder pilihan Anda. Cadangan otomatis berjalan saat aplikasi terbuka.'}</p>
    {!native && <div className="settings-inline-notice" role="note">Mode demo · fungsi cadangan dan pemulihan dinonaktifkan. Tidak ada file yang dibuat atau data yang dipulihkan.</div>}
    {error && <p className="form-error" role="alert"><AlertCircle size={16}/>{error}</p>}
    {message && <p className="settings-success" role="status"><CheckCircle2 size={16}/>{message}</p>}

    <section className="backup-status-card">
      <div className="backup-status-icon"><HardDriveDownload size={20}/></div>
      <div><span>Cadangan terakhir</span><strong>{dateLabel(config.lastBackup?.createdAtUnix)}</strong><small>{config.lastBackup?.kind === 'error' ? config.lastBackup.message : config.lastBackup?.path ?? 'Belum pernah dicadangkan'}</small></div>
    </section>

    <div className="backup-settings-grid">
      <section className="backup-setting-section">
        <h4>Lokasi penyimpanan</h4>
        <p>{android ? 'Penyimpanan internal NotaCopy' : config.directory ?? 'Belum dipilih'}</p>
        {!android && <Button variant="outline" disabled={!native || busy} onClick={() => void chooseDirectory()}><FolderOpen size={16}/>Pilih folder</Button>}
      </section>
      <section className="backup-setting-section">
        <h4>Cadangan otomatis</h4>
        <label className="field"><span>Jadwal</span><AppSelect disabled={!native || busy} value={config.schedule} onChange={event => void saveConfig({ ...config, schedule: event.target.value as BackupConfig['schedule'] })}><option value="off">Nonaktif</option><option value="daily">Setiap 24 jam</option><option value="weekly">Setiap 7 hari</option></AppSelect></label>
        <label className="field"><span>Simpan cadangan otomatis</span><AppSelect disabled={!native || busy} value={config.retention} onChange={event => void saveConfig({ ...config, retention: Number(event.target.value) })}>{[3, 5, 7, 10, 14, 30].map(count => <option key={count} value={count}>{count} file terakhir</option>)}</AppSelect></label>
        <small>Cadangan manual dan cadangan pengaman tidak dihapus otomatis.</small>
      </section>
    </div>

    <div className="backup-primary-actions"><Button disabled={!native || busy} onClick={() => void createBackup()}><HardDriveDownload size={16}/>Cadangkan sekarang</Button><Button variant="outline" disabled={!native || busy} onClick={() => void restoreBackup()}><RotateCcw size={16}/>Pulihkan data</Button></div>
    <small className="backup-manifest-note">{android ? 'File .notacopy berisi database dan metadata pemeriksaan dalam satu file.' : 'Simpan file .sqlite bersama file .notacopy.json dengan nama yang sama.'}</small>

    <section className="backup-history-section">
      <div className="backup-history-heading"><div><h4>Riwayat cadangan</h4><p>{items.length} file {android ? 'di penyimpanan aplikasi' : 'pada folder terpilih'}</p></div><Button variant="outline" disabled={!native || busy} onClick={() => void refresh()}>Muat ulang</Button></div>
      {!config.directory && <p className="backup-empty">{native ? 'Pilih folder untuk melihat riwayat dan mengaktifkan jadwal otomatis.' : 'Riwayat cadangan tersedia pada aplikasi NotaCopy.'}</p>}
      {config.directory && items.length === 0 && <p className="backup-empty">Belum ada file cadangan di folder ini.</p>}
      {items.length > 0 && <div className="backup-history-list">{items.map(item => <article className="backup-history-row" key={item.path}><span className={`backup-file-state ${item.valid ? 'valid' : 'invalid'}`}>{item.valid ? <CheckCircle2 size={16}/> : <AlertCircle size={16}/>}</span><div><strong>{item.name}</strong><small><Clock3 size={13}/>{dateLabel(item.modifiedAtUnix)} · {item.automatic ? 'Otomatis' : item.safety ? 'Pengaman' : 'Manual'}</small>{!item.valid && <small className="backup-invalid-note">Manifest tidak cocok atau tidak ada</small>}</div><span>{sizeLabel(item.bytes)}</span></article>)}</div>}
    </section>
    <p className="backup-drive-note">Google Drive belum tersedia. Fitur ini tetap mengikuti rencana Pro pada fase berikutnya.</p>
  </main>
}
