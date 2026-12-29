import {confirmDialog} from '../../platform/appDialog'
import {feedback} from '../../platform/feedback'
import {registerDataRefresh} from '../../platform/dataRefresh'
import {useCallback,useEffect,useState,useSyncExternalStore} from 'react'
import {Cloud,Download,Link2,RefreshCw,Unplug,UploadCloud,Trash2} from 'lucide-react'
import {Button} from '../../components/ui/button'
import {FieldFeedback} from '../../components/ui/field-feedback'
import {useDemo} from '../../state/demo-context'
import {invoiceSessionStore} from '../../repositories/InvoiceSessionRepository'
import {createBrowserBackup} from '../../domain/browserBackup'
import {driveErrorMessage,googleDriveBackup,type DriveFile} from '../../platform/googleDriveBackup'
import {dateTime} from '../../lib/format'

const size=(bytes?:string)=>bytes?`${(Number(bytes)/1024).toLocaleString('id-ID',{maximumFractionDigits:1})} KB`:'Ukuran belum tersedia'
export function GoogleDriveBackupPanel(){
  const {transactions,customers,services,paperSizes,settings,native,loading}=useDemo()
  const connection=useSyncExternalStore(googleDriveBackup.subscribe,googleDriveBackup.snapshot)
  const [ready,setReady]=useState(false),[busy,setBusy]=useState(false)
  const [error,setError]=useState(''),[message,setMessage]=useState('')
  const [files,setFiles]=useState<DriveFile[]>([])
  const [historyAccount,setHistoryAccount]=useState('')
  const [loaded,setLoaded]=useState(false)
  const [version,setVersion]=useState(0)
  const origin=window.location.origin
  const clientId=import.meta.env.VITE_GOOGLE_CLIENT_ID??''
  const allowedOrigins=(import.meta.env.VITE_GOOGLE_OAUTH_ORIGINS??'http://localhost:5173,http://127.0.0.1:5173').split(',').map((value:string)=>value.trim())
  const configured=!!clientId&&allowedOrigins.includes(origin)
  const prepare=()=>{
    setError('')
    void googleDriveBackup.prepare().then(()=>setReady(true)).catch(reason=>setError(driveErrorMessage(reason)))
  }
  useEffect(()=>{
    if(native||!configured)return
    let active=true
    void googleDriveBackup.prepare().then(()=>{if(active)setReady(true)}).catch(reason=>{if(active)setError(driveErrorMessage(reason))})
    return()=>{active=false}
  },[native,configured])
  useEffect(()=>{const timer=setInterval(()=>googleDriveBackup.expireIfNeeded(),1000);return()=>clearInterval(timer)},[])
  const refresh=useCallback(async()=>{
    const next=await googleDriveBackup.history()
    if(googleDriveBackup.snapshot().status!=='connected')throw new Error('Sesi Google berakhir. Hubungkan akun kembali untuk melanjutkan.')
    setFiles(next);setHistoryAccount(googleDriveBackup.snapshot().account??'');setLoaded(true)
  },[])
  useEffect(()=>registerDataRefresh(async()=>{if(connection.status==='connected')await refresh()}),[connection.status,refresh])
  useEffect(()=>{
    if(connection.status!=='connected')return
    let active=true
    void googleDriveBackup.history().then(next=>{if(active){setFiles(next);setHistoryAccount(googleDriveBackup.snapshot().account??'');setLoaded(true)}}).catch(reason=>{if(active)setError(driveErrorMessage(reason))})
    return()=>{active=false}
  },[connection.status])
  const connect=()=>{
    setBusy(true);setError('');setMessage('');setFiles([]);setLoaded(false);setHistoryAccount('')
    void googleDriveBackup.connect().then(()=>{setMessage('Akun Google terhubung. Memuat folder dan riwayat QA...');feedback.success('Akun Google berhasil terhubung.','browser-drive')}).catch(reason=>{setError(driveErrorMessage(reason));feedback.error(driveErrorMessage(reason),'browser-drive')}).finally(()=>setBusy(false))
  }
  const perform=async(action:()=>Promise<void>)=>{
    if(busy)return
    setBusy(true);setError('');setMessage('')
    feedback.pending('Memproses permintaan cadangan.','browser-drive')
    try{await action()}catch(reason){setError(driveErrorMessage(reason));feedback.error(driveErrorMessage(reason),'browser-drive')}finally{setVersion(value=>value+1);setBusy(false)}
  }
  const backup=()=>perform(async()=>{
    if(loading)throw new Error('Data QA masih dimuat. Tunggu sebentar sebelum membuat backup.')
    await invoiceSessionStore.flush()
    const file=await createBrowserBackup({transactions,customers,services,paperSizes,settings,workspace:invoiceSessionStore.current})
    try{await googleDriveBackup.upload(file)}catch(reason){
      if(googleDriveBackup.snapshot().status==='connected')try{await refresh()}catch{/* Pesan kegagalan unggah asli tetap ditampilkan. */}
      throw reason
    }
    setMessage('Backup berhasil diunggah dan diunduh kembali untuk pemeriksaan integritas. Ukuran dan checksum cocok.')
    feedback.success('Backup berhasil diunggah dan diperiksa. Ukuran dan checksum cocok.','browser-drive')
    try{await refresh()}catch{feedback.warning('Backup sudah tersimpan, tetapi riwayat belum dapat dimuat ulang.','browser-drive-history')}
  })
  const download=(file:DriveFile)=>perform(async()=>{
    const bytes=await googleDriveBackup.download(file)
    if(googleDriveBackup.snapshot().status!=='connected')throw new Error('Sesi Google berakhir. Hubungkan akun kembali untuk melanjutkan.')
    const url=URL.createObjectURL(new Blob([bytes],{type:'application/json'}))
    const link=document.createElement('a');link.href=url;link.download=Array.from(file.name.replace(/[<>:"/\\|?*]/g,'_')).filter(char=>char.charCodeAt(0)>=32).join('');link.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
    feedback.info('File sudah diperiksa. Unduhan dimulai; periksa folder Download.','browser-drive')
    setVersion(value=>value+1);setMessage('Integritas file cocok. Unduhan diserahkan ke browser; periksa folder Download Anda.')
  })
  const removeBackup=async(file:DriveFile)=>{
    if(!await confirmDialog('Hapus backup?',file.name+' akan dipindahkan ke Sampah Google Drive. Data aplikasi tidak berubah.','Hapus backup'))return
    await perform(async()=>{await googleDriveBackup.remove(file);setFiles(current=>current.filter(item=>item.id!==file.id));setMessage('Backup dipindahkan ke Sampah Google Drive.');feedback.success('Backup dipindahkan ke Sampah Google Drive.','browser-drive')})
  }
  if(native)return null
  return <section className="google-drive-qa" aria-labelledby="google-drive-title">
    <div className="backup-history-heading"><div><h4 id="google-drive-title"><Cloud size={18} aria-hidden="true"/>Google Drive Backup · Browser QA</h4><p>Snapshot data demo browser, bukan database Windows/Android. Tidak ada pemulihan atau sinkronisasi otomatis.</p></div></div>
    <div className="drive-connection" role="status"><strong>{connection.status==='connected'?'Terhubung':connection.status==='connecting'?'Menunggu login Google':connection.status==='expired'?'Sesi Google berakhir':'Belum terhubung'}</strong>{connection.account&&<span>{connection.account}</span>}<small>Origin QA: {origin}</small></div>
    {!configured&&<FieldFeedback>{!clientId?'Atur VITE_GOOGLE_CLIENT_ID pada .env.local, lalu mulai ulang Vite.':'Origin ini belum masuk VITE_GOOGLE_OAUTH_ORIGINS. Buka origin OAuth yang terdaftar di Google Cloud.'}</FieldFeedback>}
    <div className="backup-primary-actions">
      {connection.status!=='connected'&&<Button disabled={!configured||!ready||busy||connection.status==='connecting'} onClick={connect}><Link2 size={15}/>{ready?'Hubungkan Akun Google':'Menyiapkan login Google...'}</Button>}
      {!ready&&configured&&error&&<Button variant="outline" onClick={prepare}>Coba muat login lagi</Button>}
      {(connection.status==='connected'||connection.status==='expired'||connection.status==='connecting')&&<Button variant="outline" onClick={()=>{
        setError('');setMessage('');setFiles([]);setLoaded(false);setBusy(true)
        void googleDriveBackup.disconnect().then(revoked=>{feedback.info(revoked?'Akun berhasil diputuskan. File Drive tetap tersimpan.':'Koneksi lokal diputuskan; pencabutan izin Google belum terkonfirmasi.','browser-drive');setMessage(revoked?'Akun diputuskan dan izin aplikasi dicabut. File Drive tetap ada.':'Koneksi lokal diputuskan. Pencabutan izin belum terkonfirmasi; periksa koneksi aplikasi di Akun Google bila diperlukan. File Drive tetap ada.')}).catch(reason=>{setError(driveErrorMessage(reason));feedback.error(driveErrorMessage(reason),'browser-drive')}).finally(()=>setBusy(false))
      }}><Unplug size={15}/>Putuskan Akun</Button>}
      <Button disabled={connection.status!=='connected'||busy||loading} onClick={()=>void backup()}><UploadCloud size={15}/>{busy?'Memproses...':'Backup Sekarang'}</Button>
      <Button variant="outline" disabled={connection.status!=='connected'||busy} onClick={()=>void perform(async()=>{await refresh();feedback.success('Riwayat backup diperbarui.','browser-drive')})}><RefreshCw size={15}/>Muat ulang riwayat</Button>
    </div>
    <p className="settings-help">Folder: <strong>NotaCopy QA</strong>. Hanya izin drive.file; folder/file yang dibuat atau dibuka melalui aplikasi ini yang dapat diakses. Token tidak disimpan dan login perlu diulang setelah reload atau sesi berakhir.</p>
    {error&&<FieldFeedback>{error}</FieldFeedback>}{message&&<FieldFeedback tone="info">{message}</FieldFeedback>}
    <section className="backup-history-section" aria-label="Riwayat backup Google Drive" data-verification-version={version}>
      <h4>Riwayat backup Google Drive</h4>
      {(!loaded||connection.status!=='connected')&&<p className="backup-empty">{connection.status==='connected'?'Riwayat belum selesai dimuat.':'Hubungkan akun untuk melihat file backup aktual.'}</p>}
      {loaded&&connection.status==='connected'&&!files.length&&<p className="backup-empty">Belum ada cadangan browser QA pada folder ini.</p>}
      <div className="backup-history-list">{(connection.status==='connected'&&historyAccount===connection.account?files:[]).map(file=><article className="backup-history-row drive-file-row" key={file.id}>
        <div><strong>{file.name}</strong><small>{file.createdTime?dateTime(file.createdTime):'Tanggal belum tersedia'} · {size(file.size)}</small><small>{googleDriveBackup.isVerified(file)?'Terverifikasi: ukuran dan checksum cocok':googleDriveBackup.verificationFailed(file)?'Pemeriksaan belum berhasil · jangan gunakan sebelum diperiksa ulang':'Tersimpan di Drive · belum diverifikasi pada sesi ini'}</small></div>
        <Button variant="outline" disabled={busy||connection.status!=='connected'} onClick={()=>void download(file)}><Download size={14}/>Unduh & periksa</Button><Button variant="outline" disabled={busy} aria-label={`Hapus backup ${file.name}`} onClick={()=>void removeBackup(file)}><Trash2 size={14}/>Hapus</Button>
      </article>)}</div>
    </section>
  </section>
}
