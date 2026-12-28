import {feedback,feedbackSnapshot,dismissFeedback,rememberRestoreFeedback} from '../../platform/feedback'
import {backupFileName} from '../../domain/backupFileName'
import {useEffect,useRef,useState} from 'react'
import {open,save} from '@tauri-apps/plugin-dialog'
import {Cloud,Download,Link2,RefreshCw,RotateCcw,Unplug,UploadCloud,FileKey} from 'lucide-react'
import {Button} from '../../components/ui/button'
import {nativeDriveBackup,type NativeDriveFile,type NativeDriveStatus,type VerifiedNativeDownload} from '../../platform/nativeDriveBackup'
import {confirmDialog} from '../../platform/appDialog'
import {dateTime} from '../../lib/format'
import {registerDataRefresh} from '../../platform/dataRefresh'

export function NativeDriveBackupPanel({platform='Windows',adapter=nativeDriveBackup,preview=false}:{platform?:'Windows'|'Android';adapter?:typeof nativeDriveBackup;preview?:boolean}={}){
  const drive=adapter
  const android=platform==='Android'
  const [status,setStatus]=useState<NativeDriveStatus>({configured:false,connected:false})
  const [files,setFiles]=useState<NativeDriveFile[]>([])
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('')
  const running=useRef(false)
  const done=(value:string)=>{setMessage(value);feedback.success(value,'drive-operation')}
  const refreshAfterAction=async()=>{try{await refresh()}catch{setError('Tindakan selesai, tetapi riwayat belum dapat dimuat ulang. Tekan Muat riwayat untuk mencoba lagi.');feedback.warning('Tindakan selesai, tetapi riwayat belum dapat dimuat ulang.','drive-history')}}
  const [download,setDownload]=useState<VerifiedNativeDownload|null>(null)
  useEffect(()=>{let active=true;void drive.status().then(next=>{if(active)setStatus(next)}).catch(reason=>{if(active)setError(String(reason))});return()=>{active=false}},[drive])
  const refresh=async()=>setFiles((await drive.history()).files)
  useEffect(()=>registerDataRefresh(async()=>{if(status.connected)setFiles((await drive.history()).files)}),[status.connected,drive])
  const run=async(task:()=>Promise<void>)=>{if(running.current)return;running.current=true;setBusy(true);setError('');setMessage('');feedback.pending('Memproses permintaan. Tunggu hingga selesai.','drive-operation');try{await task()}catch(reason){setError(String(reason));feedback.error(String(reason),'drive-operation')}finally{running.current=false;setBusy(false);const current=feedbackSnapshot().find(item=>item.key==='drive-operation');if(current?.tone==='pending'){dismissFeedback(current.id);feedback.info('Tindakan dibatalkan atau tidak ada perubahan.','drive-operation')}}}
  const configure=()=>void run(async()=>{
    const selected=await open({title:'Pilih JSON OAuth Desktop dari Google Cloud',multiple:false,filters:[{name:'Konfigurasi OAuth Desktop',extensions:['json']}]})
    if(typeof selected!=='string')return
    await drive.configure(selected);setFiles([]);setDownload(null);setStatus(await drive.status());done('Konfigurasi Desktop berhasil disimpan.')
  })
  const connect=()=>void run(async()=>{setMessage(`${android?'Pilih akun dan setujui izin Drive pada dialog Google.':'Selesaikan login di browser sistem (maksimal 3 menit).'}`);const next=await drive.connect();setStatus({...next,configured:true});done('Akun Google berhasil terhubung.');await refreshAfterAction()})
  const restore=async(local=false)=>{
    let path:string|undefined
    if(local){const chosen=await open({title:'Pilih cadangan QA .notacopy',multiple:false,filters:[{name:'Cadangan NotaCopy',extensions:['notacopy']}]});if(typeof chosen!=='string'){feedback.info('Pemilihan cadangan dibatalkan.','drive-operation');return}path=chosen}
    if(!await confirmDialog(`Pulihkan data ${platform} QA?`,`Data backup yang belum ada akan ditambahkan ke ${platform} QA. Nota, draft, pembayaran, dan pengaturan yang sudah ada tetap memakai versi sekarang. Cadangan pengaman dibuat terlebih dahulu. Jika ada konflik nomor nota atau hubungan data, pemulihan dibatalkan tanpa mengubah data.`,'Pulihkan data QA')){feedback.info('Pemulihan dibatalkan. Data tetap seperti semula.','drive-operation');return}
    await run(async()=>{if(path)await drive.restoreLocal(path);else if(download)await drive.restore(download.ticket);else return;if(preview)done('Pratinjau pemulihan selesai. Data aplikasi tidak diubah.');else{done('Data berhasil dipulihkan.');rememberRestoreFeedback();window.location.reload()}})
  }
  return <section className="native-drive-panel" aria-label={`Cadangan ${platform} QA`}>
    {preview&&<p className="settings-inline-notice" role="note">Pratinjau Android menggunakan data contoh. Login, upload dan unduh Google nyata belum dijalankan.</p>}
    <div className="native-drive-status"><Cloud size={20}/><div><strong>Google Drive · {platform} QA</strong><small>{status.connected?`Izin tersimpan${status.email?` · ${status.email}`:''}`:'Belum terhubung'} · SQLite QA saja</small></div></div>
    {!android&&!status.configured&&<p className="settings-inline-notice">Impor JSON OAuth jenis Desktop app, lalu hubungkan akun Google.</p>}
    <div className="native-drive-actions">
      {!android&&<Button variant="outline" disabled={busy} onClick={configure}><FileKey size={15}/>Impor konfigurasi Desktop</Button>}
      {!status.connected?<Button disabled={busy||!status.configured} onClick={connect}><Link2 size={15}/>Hubungkan Akun Google</Button>:<>
        <Button variant="outline" disabled={busy} onClick={()=>void run(async()=>{await drive.disconnect();setStatus(await drive.status());setFiles([]);setDownload(null);done('Akun diputuskan. File di Drive tetap tersimpan.')})}><Unplug size={15}/>Putuskan Akun</Button>
        <Button disabled={busy} onClick={()=>void run(async()=>{setDownload(await drive.upload());done('Backup berhasil diunggah dan diperiksa. Data cadangan siap digunakan.');await refreshAfterAction()})}><UploadCloud size={15}/>Backup Sekarang</Button>
        <Button variant="outline" disabled={busy} onClick={()=>void run(async()=>{await refresh();done('Riwayat backup diperbarui.')})}><RefreshCw size={15}/>Muat riwayat</Button>
      </>}
    </div>
    {busy&&<p role="status">Sedang diproses… {message}</p>}
    {error&&<p className="native-drive-feedback error" role="alert">{error}{status.connected&&' Jika izin berakhir, putuskan lalu hubungkan kembali.'}</p>}
    {!busy&&message&&<p className="native-drive-feedback" role="status">{message}</p>}
    <small>Folder NotaCopy QA / {platform}-perangkat. Backup manual; jadwal otomatis belum diaktifkan.</small>
    {files.length>0&&<div className="native-drive-history"><h4>Riwayat Drive perangkat ini</h4>{files.map(file=><article key={file.id}><div><strong>{file.name}</strong><small>{file.createdTime?dateTime(file.createdTime):'Tanggal tidak tersedia'} · {Math.ceil(Number(file.size??0)/1024)} KB · {file.verified?'Pernah diverifikasi di perangkat ini':'Belum diperiksa di perangkat ini'}</small></div><Button variant="outline" disabled={busy} onClick={()=>void run(async()=>{setDownload(await drive.download(file.id));done(`Unduhan valid. Backup siap dipulihkan ke ${platform} QA.`);await refreshAfterAction()})}><Download size={15}/>Unduh & periksa</Button></article>)}</div>}
    {download&&<div className="native-drive-feedback"><span>File valid tersimpan: <span className="native-drive-path">{download.path}</span></span><Button variant="outline" disabled={busy} onClick={()=>void restore().catch(reason=>feedback.error(String(reason),'drive-operation'))}><RotateCcw size={15}/>Pulihkan backup ini</Button></div>}
    {!android&&<div className="native-drive-actions native-drive-local"><Button variant="outline" disabled={busy} onClick={()=>void run(async()=>{const path=await save({title:'Ekspor cadangan QA',defaultPath:backupFileName('NotaCopy-QA','notacopy'),filters:[{name:'Cadangan NotaCopy',extensions:['notacopy']}]});if(!path)return;await drive.exportLocal(path);done('File cadangan berhasil disimpan dan diperiksa.')})}><Download size={15}/>Ekspor .notacopy</Button><Button variant="outline" disabled={busy} onClick={()=>void restore(true).catch(reason=>feedback.error(String(reason),'drive-operation'))}><RotateCcw size={15}/>Pulihkan file lokal</Button></div>}
  </section>
}
