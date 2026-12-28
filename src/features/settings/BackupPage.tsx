import {feedback,rememberRestoreFeedback} from '../../platform/feedback'
import {backupFileName} from '../../domain/backupFileName'
import { AppSelect } from '../../components/ui/app-select'
import {RestoreMergePreview} from './RestoreMergePreview'
import {AndroidDrivePreview} from './AndroidDrivePreview'
import {driveBrowserEnabled} from '../../platform/googleDriveBackup'
import {GoogleDriveBackupPanel} from './GoogleDriveBackupPanel'
import {NativeDriveBackupPanel} from './NativeDriveBackupPanel'
import {nativeDriveBackup} from '../../platform/nativeDriveBackup'
import {registerDataRefresh} from '../../platform/dataRefresh'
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
  const [nativeDrive,setNativeDrive]=useState(false)
  useEffect(()=>{if(!native)return;let active=true;void nativeDriveBackup.available().then(result=>{if(active)setNativeDrive(result.available)}).catch(()=>{});return()=>{active=false}},[native])

  const refresh = useCallback(async () => {
    if (!native) return
    const next = await invoke<BackupConfig>('load_backup_config')
    const backups = await invoke<BackupItem[]>('list_local_backups')
    setConfig(next)
    setItems(backups)
  }, [native])
  useEffect(()=>registerDataRefresh(refresh),[refresh])
  useEffect(() => {
    if (!native) return
    let active = true
    void Promise.all([invoke<BackupConfig>('load_backup_config'), invoke<BackupItem[]>('list_local_backups')])
      .then(([next, backups]) => { if (active) { setConfig(next); setItems(backups) } })
      .catch(reason => reportError(`Data cadangan gagal dimuat: ${String(reason)}`))
    return () => { active = false }
  }, [native, reportError])

  const refreshAfterAction=async()=>{try{await refresh()}catch{feedback.warning('Tindakan selesai, tetapi riwayat belum dapat dimuat ulang.','backup-history')}}

  const saveConfig = async (next: BackupConfig) => {
    if (!native) return
    setBusy(true); setError(''); setMessage('');feedback.pending('Sedang memproses cadangan.','local-backup')
    try {
      const saved = await invoke<BackupConfig>('save_backup_config', { config: next })
      setConfig(current => ({ ...current, ...saved }))
      setMessage('Pengaturan cadangan tersimpan.');feedback.success('Pengaturan cadangan tersimpan.','local-backup')
      await refreshAfterAction()
    } catch (reason) { setError(`Pengaturan gagal disimpan: ${String(reason)}`);feedback.error(`Pengaturan gagal disimpan: ${String(reason)}`,'local-backup') }
    finally { setBusy(false) }
  }

  const handleDialogTask=async(task:()=>Promise<void>)=>{try{await task()}catch(reason){feedback.error('Tindakan belum dapat dilanjutkan. '+String(reason),'local-backup')}}

  const chooseDirectory = async () => {
    if (!native) return
    const selected = await open({ directory: true, multiple: false, title: 'Pilih folder cadangan' })
    if (typeof selected === 'string') await saveConfig({ ...config, directory: selected })
    else feedback.info('Pemilihan folder dibatalkan.','local-backup')
  }

  const createBackup = async () => {
    if (!native) return
    const extension = android ? 'notacopy' : 'sqlite'
    const path = await save({ title: 'Simpan cadangan NotaCopy', defaultPath: backupFileName('NotaCopy-cadangan',extension), filters: [{ name: 'Cadangan NotaCopy', extensions: [extension] }] })
    if (!path) {feedback.info('Pembuatan cadangan dibatalkan.','local-backup');return}
    setBusy(true); setError(''); setMessage('');feedback.pending('Sedang memproses cadangan.','local-backup')
    try {
      const result = await invoke<{ path: string; bytes: number; createdAtUnix: number }>('create_local_backup', { path })
      setMessage(`Cadangan berhasil dibuat (${sizeLabel(result.bytes)}).`);feedback.success('Cadangan berhasil dibuat dan diperiksa.','local-backup')
      await refreshAfterAction()
    } catch (reason) { setError(`Cadangan gagal dibuat: ${String(reason)}`);feedback.error(`Cadangan gagal dibuat: ${String(reason)}`,'local-backup') }
    finally { setBusy(false) }
  }

  const restoreBackup = async () => {
    if (!native) return
    const extension = android ? 'notacopy' : 'sqlite'
    const selected = await open({ multiple: false, title: 'Pilih file cadangan', filters: [{ name: 'Cadangan NotaCopy', extensions: [extension] }] })
    if (typeof selected !== 'string') {feedback.info('Pemilihan cadangan dibatalkan.','local-backup');return}
    const confirmed = await confirmDialog('Pulihkan data', 'Data dari backup yang belum ada akan ditambahkan. Nota, draft, pembayaran, dan pengaturan yang sudah ada tetap memakai versi sekarang. Cadangan pengaman dibuat terlebih dahulu. Jika nomor nota atau hubungan data bertentangan, pemulihan dibatalkan tanpa mengubah data. Lanjutkan?')
    if (!confirmed) {feedback.info('Pemulihan dibatalkan. Data tetap seperti semula.','local-backup');return}
    setBusy(true); setError(''); setMessage('');feedback.pending('Sedang memproses cadangan.','local-backup')
    try {
      const result = await invoke<{ restored: boolean; safetyBackup: string }>('restore_local_backup', { path: selected })
      if(!result.restored)throw new Error('Pemulihan belum selesai. Data belum dianggap berhasil dipulihkan.')
      setMessage(`Data berhasil dipulihkan. Cadangan pengaman: ${result.safetyBackup}`)
      rememberRestoreFeedback()
      window.location.reload()
    } catch (reason) { setError(`Pemulihan gagal: ${String(reason)}`);feedback.error(`Pemulihan gagal: ${String(reason)}`,'local-backup') }
    finally { setBusy(false) }
  }

  if(!native&&import.meta.env.DEV&&new URLSearchParams(window.location.search).get('drivePreview')==='android')return <main className="settings-detail-content backup-settings"><AndroidDrivePreview/></main>
  if(nativeDrive&&!android)return <main className="settings-detail-content backup-settings"><NativeDriveBackupPanel/></main>
  return <main className="settings-detail-content backup-settings">
    {nativeDrive&&android&&<NativeDriveBackupPanel platform="Android"/>}
    <p>{!native ? 'Lihat pengaturan cadangan yang tersedia di aplikasi NotaCopy.' : android ? 'Cadangan otomatis tersimpan di penyimpanan aplikasi. Cadangkan sekarang untuk mengekspor file ke lokasi pilihan Android.' : 'Simpan salinan data NotaCopy di folder pilihan Anda. Cadangan otomatis berjalan saat aplikasi terbuka.'}</p>
    {!native && <div className="settings-inline-notice" role="note">Mode browser QA · cadangan SQLite lokal dan pemulihan dinonaktifkan.{driveBrowserEnabled?' Google Drive di bawah memakai snapshot JSON data demo browser.':' Google Drive browser QA belum diaktifkan pada konfigurasi development.'}</div>}
    {!native&&import.meta.env.DEV&&<RestoreMergePreview/>}
    {!native&&driveBrowserEnabled&&<GoogleDriveBackupPanel/>}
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
        {!android && <Button variant="outline" disabled={!native || busy} onClick={() => void handleDialogTask(chooseDirectory)}><FolderOpen size={16}/>Pilih folder</Button>}
      </section>
      <section className="backup-setting-section">
        <h4>Cadangan otomatis</h4>
        <label className="field"><span>Jadwal</span><AppSelect disabled={!native || busy} value={config.schedule} onChange={event => void saveConfig({ ...config, schedule: event.target.value as BackupConfig['schedule'] })}><option value="off">Nonaktif</option><option value="daily">Setiap 24 jam</option><option value="weekly">Setiap 7 hari</option></AppSelect></label>
        <label className="field"><span>Simpan cadangan otomatis</span><AppSelect disabled={!native || busy} value={config.retention} onChange={event => void saveConfig({ ...config, retention: Number(event.target.value) })}>{[3, 5, 7, 10, 14, 30].map(count => <option key={count} value={count}>{count} file terakhir</option>)}</AppSelect></label>
        <small>Cadangan manual dan cadangan pengaman tidak dihapus otomatis.</small>
      </section>
    </div>

    <div className="backup-primary-actions"><Button disabled={!native || busy} onClick={() => void handleDialogTask(createBackup)}><HardDriveDownload size={16}/>Cadangkan sekarang</Button><Button variant="outline" disabled={!native || busy} onClick={() => void handleDialogTask(restoreBackup)}><RotateCcw size={16}/>Pulihkan data</Button></div>
    <small className="backup-manifest-note">{android ? 'File .notacopy berisi database dan metadata pemeriksaan dalam satu file.' : 'Simpan file .sqlite bersama file .notacopy.json dengan nama yang sama.'}</small>

    <section className="backup-history-section">
      <div className="backup-history-heading"><div><h4>Riwayat cadangan</h4><p>{items.length} file {android ? 'di penyimpanan aplikasi' : 'pada folder terpilih'}</p></div><Button variant="outline" disabled={!native || busy} onClick={() => void refresh().then(()=>feedback.success('Riwayat cadangan diperbarui.','backup-history')).catch(reason=>feedback.error(`Riwayat gagal dimuat: ${String(reason)}`,'backup-history'))}>Muat ulang</Button></div>
      {!config.directory && <p className="backup-empty">{native ? 'Pilih folder untuk melihat riwayat dan mengaktifkan jadwal otomatis.' : 'Riwayat cadangan tersedia pada aplikasi NotaCopy.'}</p>}
      {config.directory && items.length === 0 && <p className="backup-empty">Belum ada file cadangan di folder ini.</p>}
      {items.length > 0 && <div className="backup-history-list">{items.map(item => <article className="backup-history-row" key={item.path}><span className={`backup-file-state ${item.valid ? 'valid' : 'invalid'}`}>{item.valid ? <CheckCircle2 size={16}/> : <AlertCircle size={16}/>}</span><div><strong>{item.name}</strong><small><Clock3 size={13}/>{dateLabel(item.modifiedAtUnix)} · {item.automatic ? 'Otomatis' : item.safety ? 'Pengaman' : 'Manual'}</small>{!item.valid && <small className="backup-invalid-note">Manifest tidak cocok atau tidak ada</small>}</div><span>{sizeLabel(item.bytes)}</span></article>)}</div>}
    </section>
    {(native||!driveBrowserEnabled)&&<p className="backup-drive-note">Google Drive hanya tersedia untuk Browser QA development pada Phase 08. Integrasi native belum diaktifkan.</p>}
  </main>
}
