import {LocalBackupHistory,type BackupItem} from './LocalBackupHistory'
import {feedback,rememberRestoreFeedback} from '../../platform/feedback'
import {backupFileName} from '../../domain/backupFileName'
import { AppSelect } from '../../components/ui/app-select'
import {RestoreMergePreview} from './RestoreMergePreview'
import {AndroidDrivePreview} from './AndroidDrivePreview'
import {DriveSchedulerPreview} from './DriveSchedulerPreview'
import {driveBrowserEnabled} from '../../platform/googleDriveBackup'
import {GoogleDriveBackupPanel} from './GoogleDriveBackupPanel'
import {NativeDriveBackupPanel} from './NativeDriveBackupPanel'
import {nativeDriveBackup} from '../../platform/nativeDriveBackup'
import {registerDataRefresh} from '../../platform/dataRefresh'
import { confirmDialog } from '../../platform/appDialog'
import { useCallback, useEffect, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { open, save } from '@tauri-apps/plugin-dialog'
import { AlertCircle, CheckCircle2, FolderOpen, HardDriveDownload, RotateCcw } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { InfoHint } from '../../components/ui/info-hint'
import { useDemo } from '../../state/demo-context'
import { dateTime } from '../../lib/format'

type BackupConfig = {
  directory: string | null
  schedule: 'off' | 'daily' | 'weekly'
  retention: number
  lastAutomaticAt?: number | null
  lastBackup?: { path?: string; bytes?: number; createdAtUnix?: number; kind?: string; message?: string } | null
}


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

  const deleteBackup=async(item:BackupItem)=>{
    if(!await confirmDialog('Hapus backup lokal?',item.name+' akan dihapus dari penyimpanan. Nota dan data aplikasi tidak dihapus.','Hapus backup'))return
    setBusy(true);feedback.pending('Menghapus backup lokal.','local-backup')
    try{const result=await invoke<{metadataRemoved:boolean}>('delete_local_backup',{path:item.path,confirmed:true});setItems(current=>current.filter(old=>old.path!==item.path));feedback.success('Backup lokal berhasil dihapus.','local-backup');if(!result.metadataRemoved)feedback.warning('Backup terhapus, tetapi file metadata belum dapat dibersihkan.','backup-history')}
    catch(reason){feedback.error(String(reason),'local-backup')}finally{setBusy(false)}
  }
  const restoreBackup = async (item?:BackupItem) => {
    if (!native) return
    if(item&&!item.valid){feedback.error('Cadangan belum lolos pemeriksaan. Pilih file cadangan yang valid.','local-backup');return}
    const extension = android ? 'notacopy' : 'sqlite'
    const selected = item?.path??await open({ multiple: false, title: 'Pilih file cadangan', filters: [{ name: 'Cadangan NotaCopy', extensions: [extension] }] })
    if (typeof selected !== 'string') {feedback.info('Pemilihan cadangan dibatalkan.','local-backup');return}
    const confirmed = await confirmDialog('Pulihkan data', (item?item.name+'. ':'')+'Data dari backup yang belum ada akan ditambahkan. Nota, draft, pembayaran, dan pengaturan yang sudah ada tetap memakai versi sekarang. Cadangan pengaman dibuat terlebih dahulu. Jika nomor nota atau hubungan data bertentangan, pemulihan dibatalkan tanpa mengubah data. Lanjutkan?')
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

  if(!native&&import.meta.env.DEV&&new URLSearchParams(window.location.search).get('drivePreview')==='scheduler')return <main className="settings-detail-content backup-settings"><DriveSchedulerPreview/></main>
  if(!native&&import.meta.env.DEV&&new URLSearchParams(window.location.search).get('drivePreview')==='android')return <main className="settings-detail-content backup-settings"><AndroidDrivePreview/></main>
  return <main className="settings-detail-content backup-settings">
    {nativeDrive&&<NativeDriveBackupPanel platform={android?'Android':'Windows'}/>}
    {!native && <div className="settings-inline-notice" role="note">Mode browser QA · cadangan SQLite lokal dan pemulihan dinonaktifkan.{driveBrowserEnabled?' Google Drive di bawah memakai snapshot JSON data demo browser.':' Google Drive browser QA belum diaktifkan pada konfigurasi development.'}</div>}
    {!native&&import.meta.env.DEV&&<RestoreMergePreview/>}
    {!native&&driveBrowserEnabled&&<GoogleDriveBackupPanel/>}
    {error && <p className="form-error" role="alert"><AlertCircle size={16}/>{error}</p>}
    {message && <p className="settings-success" role="status"><CheckCircle2 size={16}/>{message}</p>}

    <section className="backup-status-card" aria-label="Cadangan lokal">
      <div className="backup-status-icon"><HardDriveDownload size={20}/></div>
      <div><h3>Cadangan lokal</h3><span>Cadangan terakhir</span><strong>{dateLabel(config.lastBackup?.createdAtUnix)}</strong><small>{config.lastBackup?.kind === 'error' ? config.lastBackup.message : config.lastBackup?.path ?? 'Belum pernah dicadangkan'}</small></div>
    </section>

    <div className="backup-settings-grid">
      <section className="backup-setting-section">
        <div className="flex items-center justify-between gap-2"><h4>Lokasi penyimpanan</h4><InfoHint title="Lokasi penyimpanan" message={!native ? 'Cadangan lokal tersedia pada aplikasi NotaCopy.' : android ? 'Cadangan otomatis tersimpan di penyimpanan internal aplikasi. Gunakan Cadangkan sekarang untuk mengekspor file ke lokasi pilihan Android.' : nativeDrive ? 'Simpan cadangan lokal ke folder pilihan Anda. Pencadangan manual tidak memerlukan akun Google.' : 'Simpan salinan data NotaCopy di folder pilihan Anda. Cadangan otomatis berjalan saat aplikasi terbuka.'}/></div>
        <p>{android ? 'Penyimpanan internal NotaCopy' : config.directory ?? 'Belum dipilih'}</p>
        {!android && <Button variant="outline" disabled={!native || busy} onClick={() => void handleDialogTask(chooseDirectory)}><FolderOpen size={16}/>Pilih folder</Button>}
      </section>
      <section className="backup-setting-section">
        <div className="flex items-center justify-between gap-2"><h4>Cadangan otomatis</h4><InfoHint title="Cadangan otomatis" message="Setiap jadwal membuat satu cadangan baru. Riwayat sebelumnya disimpan sesuai jumlah file terakhir yang dipilih. Cadangan manual dan cadangan pengaman tidak dihapus otomatis."/></div>
        {nativeDrive&&!android?<p>Jadwal cadangan lokal belum tersedia pada build Windows QA ini. Gunakan Cadangkan sekarang untuk menyimpan ke komputer. Jadwal Google Drive diatur terpisah pada panel di atas.</p>:<>
        <label className="field"><span>Jadwal</span><AppSelect disabled={!native || busy} value={config.schedule} onChange={event => void saveConfig({ ...config, schedule: event.target.value as BackupConfig['schedule'] })}><option value="off">Nonaktif</option><option value="daily">Setiap 24 jam</option><option value="weekly">Setiap 7 hari</option></AppSelect></label>
        <label className="field"><span>Simpan cadangan otomatis</span><AppSelect disabled={!native || busy} value={config.retention} onChange={event => void saveConfig({ ...config, retention: Number(event.target.value) })}>{[3, 5, 7, 10, 14, 30].map(count => <option key={count} value={count}>{count} file terakhir</option>)}</AppSelect></label>
        </>}
      </section>
    </div>

    <div className="backup-primary-actions"><Button disabled={!native || busy} onClick={() => void handleDialogTask(createBackup)}><HardDriveDownload size={16}/>Cadangkan sekarang</Button><Button variant="outline" disabled={!native || busy} onClick={() => void handleDialogTask(()=>restoreBackup())}><RotateCcw size={16}/>Pulihkan data</Button></div>

    <section className="backup-history-section">
      <div className="backup-history-heading"><div><div className="flex items-center gap-1.5"><h4>Riwayat Cadangan Lokal</h4><InfoHint title="Format file cadangan" message={android ? 'File .notacopy berisi database dan metadata pemeriksaan dalam satu file.' : 'Simpan file .sqlite bersama file .notacopy.json dengan nama yang sama.'}/></div><p>{items.length} file {android ? 'di penyimpanan aplikasi' : 'pada folder terpilih'}</p></div>{items.length===0&&<Button variant="outline" disabled={!native||busy} onClick={()=>void refresh().catch(reason=>feedback.error(String(reason),'backup-history'))}>Muat ulang</Button>}</div>
      {!config.directory && <p className="backup-empty local-history-empty">{native ? nativeDrive&&!android?'Pilih folder untuk melihat riwayat cadangan lokal.':'Pilih folder untuk melihat riwayat dan mengaktifkan jadwal otomatis.' : 'Riwayat cadangan tersedia pada aplikasi NotaCopy.'}</p>}
      {config.directory && items.length === 0 && <p className="backup-empty">Belum ada file cadangan di folder ini.</p>}
      {items.length>0&&<LocalBackupHistory items={items} busy={busy} onDelete={item=>void deleteBackup(item)} onRestore={item=>void handleDialogTask(()=>restoreBackup(item))} onReload={()=>void refresh().then(()=>feedback.success('Riwayat cadangan diperbarui.','backup-history')).catch(reason=>feedback.error(`Riwayat gagal dimuat: ${String(reason)}`,'backup-history'))}/>}
    </section>
  </main>
}
