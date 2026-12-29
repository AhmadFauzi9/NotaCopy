import {feedback,feedbackSnapshot,dismissFeedback,rememberRestoreFeedback} from '../../platform/feedback'
import {backupFileName} from '../../domain/backupFileName'
import {useCallback,useEffect,useRef,useState} from 'react'
import {open,save} from '@tauri-apps/plugin-dialog'
import {CheckCircle2,Clock3,Cloud,Download,Link2,RefreshCw,RotateCcw,Unplug,UploadCloud,FileKey,Trash2} from 'lucide-react'
import {Button} from '../../components/ui/button'
import {InfoHint} from '../../components/ui/info-hint'
import {nativeDriveBackup,type NativeDriveFile,type NativeDriveStatus,type VerifiedNativeDownload} from '../../platform/nativeDriveBackup'
import {confirmDialog} from '../../platform/appDialog'
import {dateTime} from '../../lib/format'
import {registerDataRefresh} from '../../platform/dataRefresh'
import {DriveSchedulePanel} from './DriveSchedulePanel'
import {subscribeDriveChanges} from '../../platform/driveChanges'
import type {DriveScheduleAdapter} from '../../platform/driveSchedule'

export function NativeDriveBackupPanel({platform='Windows',adapter=nativeDriveBackup,preview=false,schedulerAdapter}:{platform?:'Windows'|'Android';adapter?:typeof nativeDriveBackup;preview?:boolean;schedulerAdapter?:DriveScheduleAdapter}={}){
  const drive=adapter
  const android=platform==='Android'
  const [status,setStatus]=useState<NativeDriveStatus>({configured:false,connected:false})
  const [files,setFiles]=useState<NativeDriveFile[]>([])
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('')
  const running=useRef(false)
  const connecting=useRef<string|null>(null)
  const [connectingId,setConnectingId]=useState<string|null>(null)
  const [cancellingId,setCancellingId]=useState<string|null>(null)
  const verifiedAt=useRef(0)
  const accountEpoch=useRef(0)
  const [statusError,setStatusError]=useState('')
  const done=(value:string)=>{setMessage(value);feedback.success(value,'drive-operation')}
  const refreshAfterAction=async()=>{try{await refresh()}catch{setError('Tindakan selesai, tetapi riwayat belum dapat dimuat ulang. Tekan Muat riwayat untuk mencoba lagi.');feedback.warning('Tindakan selesai, tetapi riwayat belum dapat dimuat ulang.','drive-history')}}
  const [download,setDownload]=useState<VerifiedNativeDownload|null>(null)
  const [downloadedFileId,setDownloadedFileId]=useState<string|null>(null)
  const refresh=useCallback(async()=>{const epoch=accountEpoch.current;const next=await drive.history();if(epoch!==accountEpoch.current)return;setFiles(next.files);setError('');const state=await drive.status();if(epoch===accountEpoch.current){setStatus(state);setStatusError('')}},[drive])
  useEffect(()=>{let active=true;void drive.status().then(next=>{if(active){setStatus(next);setStatusError('')}}).catch(reason=>{if(active)setStatusError(String(reason))});return()=>{active=false}},[drive])
  useEffect(()=>()=>{const id=connecting.current;connecting.current=null;if(id)void drive.cancelConnect(id).catch(()=>{})},[drive])
  useEffect(()=>registerDataRefresh(async()=>{if(!status.connected)return;try{await refresh()}catch(reason){setError(String(reason));throw reason}}),[status.connected,refresh])
  useEffect(()=>subscribeDriveChanges(event=>{
    const next=event.status
    if(preview||event.kind!=='schedule'||!next?.lastVerifiedAt||next.lastVerifiedAt<=verifiedAt.current||!['verified','upToDate'].includes(next.status)||running.current)return
    verifiedAt.current=next.lastVerifiedAt
    const epoch=accountEpoch.current
    void refresh().then(()=>{if(epoch!==accountEpoch.current)return;setMessage('Backup Drive terverifikasi; riwayat diperbarui.');feedback.success('Backup Drive terverifikasi.','drive-operation')}).catch(()=>{if(epoch===accountEpoch.current)setError('Backup terverifikasi, tetapi riwayat belum dapat dimuat. Coba Muat riwayat.')})
  }),[preview,refresh])
  const run=async(task:()=>Promise<void>)=>{if(running.current)return;running.current=true;setBusy(true);setError('');setMessage('');feedback.pending('Memproses permintaan. Tunggu hingga selesai.','drive-operation');try{await task()}catch(reason){const text=String(reason);if(text.toLowerCase().includes('dibatalkan')){setMessage(text);feedback.info(text,'drive-operation')}else{setError(text);feedback.error(text,'drive-operation')}try{setStatus(await drive.status())}catch{/* Preserve the action error, not a second status error. */}}finally{running.current=false;setBusy(false);const current=feedbackSnapshot().find(item=>item.key==='drive-operation');if(current?.tone==='pending'){dismissFeedback(current.id);feedback.info('Tindakan dibatalkan atau tidak ada perubahan.','drive-operation')}}}
  const configure=()=>void run(async()=>{
    const selected=await open({title:'Pilih JSON OAuth Desktop dari Google Cloud',multiple:false,filters:[{name:'Konfigurasi OAuth Desktop',extensions:['json']}]})
    if(typeof selected!=='string')return
    await drive.configure(selected);setFiles([]);setDownload(null);setStatus(await drive.status());done('Konfigurasi Desktop berhasil disimpan.')
  })
  const connect=async()=>{
    if(running.current)return
    const id=crypto.randomUUID();connecting.current=id;setConnectingId(id);running.current=true;setBusy(true);setError('')
    setMessage(android?'Pilih akun Google pada dialog Google.':'Pilih akun Google di browser sistem (maksimal 3 menit).')
    feedback.pending('Menunggu penghubungan akun Google.','drive-operation')
    try{
      const next=await drive.connect(id)
      if(connecting.current!==id)return
      setConnectingId(null)
      accountEpoch.current++;verifiedAt.current=0;setFiles([]);setDownload(null);setDownloadedFileId(null)
      setStatus({...next,configured:true});done('Akun Google berhasil terhubung.');await refreshAfterAction()
    }catch(reason){
      if(connecting.current!==id)return
      const text=String(reason)
      if(text.toLowerCase().includes('dibatalkan')){setMessage('Penghubungan akun Google dibatalkan.');feedback.info('Penghubungan akun Google dibatalkan.','drive-operation')}
      else {setMessage('');setError(text);feedback.error(text,'drive-operation')}
    }finally{
      if(connecting.current===id){connecting.current=null;setConnectingId(null);running.current=false;setBusy(false)}
    }
  }
  const cancelConnect=async()=>{
    const id=connecting.current;if(!id||cancellingId===id)return
    setCancellingId(id)
    try{
      const result=await drive.cancelConnect(id)
      if(connecting.current!==id)return
      if(result.cancelled){connecting.current=null;setConnectingId(null);running.current=false;setBusy(false);setError('');setMessage('Penghubungan akun Google dibatalkan.');feedback.info('Penghubungan akun Google dibatalkan.','drive-operation')}
      else feedback.info('Koneksi sedang diselesaikan. Tunggu sebentar.','drive-operation')
    }catch(reason){if(connecting.current===id){setError(String(reason));feedback.error(String(reason),'drive-operation')}}
    finally{setCancellingId(current=>current===id?null:current)}
  }
  const removeBackup=async(file:NativeDriveFile)=>{
    if(!await confirmDialog('Hapus backup?',file.name+' akan dipindahkan ke Sampah Google Drive. Nota dan data aplikasi tetap aman.','Hapus backup'))return
    await run(async()=>{await drive.remove(file.id);setFiles(current=>current.filter(item=>item.id!==file.id));if(downloadedFileId===file.id){setDownload(null);setDownloadedFileId(null)}done('Backup dipindahkan ke Sampah Google Drive.');await refreshAfterAction()})
  }
  const restore=async(local=false)=>{
    let path:string|undefined
    if(local){const chosen=await open({title:'Pilih cadangan QA .notacopy',multiple:false,filters:[{name:'Cadangan NotaCopy',extensions:['notacopy']}]});if(typeof chosen!=='string'){feedback.info('Pemilihan cadangan dibatalkan.','drive-operation');return}path=chosen}
    if(!await confirmDialog(`Pulihkan data ${platform} QA?`,`Data backup yang belum ada akan ditambahkan ke ${platform} QA. Nota, draft, pembayaran, dan pengaturan yang sudah ada tetap memakai versi sekarang. Cadangan pengaman dibuat terlebih dahulu. Jika ada konflik nomor nota atau hubungan data, pemulihan dibatalkan tanpa mengubah data.`,'Pulihkan data QA')){feedback.info('Pemulihan dibatalkan. Data tetap seperti semula.','drive-operation');return}
    await run(async()=>{if(path)await drive.restoreLocal(path);else if(download)await drive.restore(download.ticket);else return;if(preview)done('Pratinjau pemulihan selesai. Data aplikasi tidak diubah.');else{done('Data berhasil dipulihkan.');rememberRestoreFeedback();window.location.reload()}})
  }
  return <section className="native-drive-panel" aria-label={`Cadangan ${platform} QA`}>
    {preview&&<p className="settings-inline-notice" role="note">Pratinjau Android menggunakan data contoh. Login, upload dan unduh Google nyata belum dijalankan.</p>}
    <div className="native-drive-status"><Cloud size={20}/><div className="flex-1 min-w-0"><strong>Google Drive · {platform} QA</strong><small>{status.connected?`Izin tersimpan${status.email?` · ${status.email}`:''}`:'Belum terhubung'} · SQLite QA saja</small></div><InfoHint title="Lokasi Google Drive" message={`Cadangan disimpan di folder NotaCopy QA / ${platform}-perangkat pada Google Drive Anda.`}/></div>
    {!android&&!status.configured&&<p className="settings-inline-notice">Impor JSON OAuth jenis Desktop app, lalu hubungkan akun Google.</p>}
    <div className="native-drive-actions">
      {!android&&<Button variant="outline" disabled={busy} onClick={configure}><FileKey size={15}/>Impor konfigurasi Desktop</Button>}
      {!status.connected?<><Button disabled={busy||!status.configured} onClick={()=>void connect()}><Link2 size={15}/>{connectingId?'Menghubungkan…':'Hubungkan Akun Google'}</Button>{connectingId&&<Button variant="outline" disabled={cancellingId===connectingId} onClick={()=>void cancelConnect()}>{cancellingId===connectingId?'Membatalkan…':'Batal'}</Button>}</>:<>
        <Button variant="outline" disabled={busy} onClick={()=>void run(async()=>{accountEpoch.current++;verifiedAt.current=0;await drive.disconnect();setStatus(await drive.status());setFiles([]);setDownload(null);setDownloadedFileId(null);done('Akun diputuskan. File di Drive tetap tersimpan.')})}><Unplug size={15}/>Putuskan Akun</Button>
        <Button disabled={busy} onClick={()=>void run(async()=>{const result=await drive.upload();setDownload(result);setDownloadedFileId(null);done(result.recovered?'Backup yang sempat tertunda berhasil diperiksa. Tekan Backup Sekarang lagi untuk mencadangkan perubahan setelah snapshot tersebut.':'Backup berhasil diunggah dan diperiksa. Data cadangan siap digunakan.');await refreshAfterAction()})}><UploadCloud size={15}/>Backup Sekarang</Button>
        <Button variant="outline" disabled={busy} onClick={()=>void run(async()=>{await refresh();done('Riwayat backup diperbarui.')})}><RefreshCw size={15}/>Muat riwayat</Button>
      </>}
    </div>
    {busy&&<div className="native-drive-connecting"><p role="status">Sedang diproses… {message}</p></div>}
    {(error||statusError)&&<p className="native-drive-feedback error" role="alert">{error||statusError}</p>}
    {status.authState==='reconnect'&&<p className="native-drive-feedback" role="status">Hubungkan ulang akun Google untuk memperbarui izin.</p>}
    {!busy&&message&&<p className="native-drive-feedback" role="status">{message}</p>}
    {!preview&&<DriveSchedulePanel adapter={schedulerAdapter} connected={status.connected}/>}
    {files.length>0&&<section className="backup-history-section native-drive-history" aria-label="Riwayat Drive perangkat ini"><div className="backup-history-heading"><div><h4>Riwayat Drive perangkat ini</h4><p>{files.length} file di Google Drive</p></div><Button variant="outline" size="compact" disabled={busy} onClick={()=>void run(async()=>{await refresh();done('Riwayat backup diperbarui.')})}><RefreshCw size={14}/>Muat ulang</Button></div><div className="backup-history-list">{files.map(file=><article className="backup-history-row native-drive-row" key={file.id}><span className={`backup-file-state ${file.verified?'valid':''}`}>{file.verified?<CheckCircle2 size={16}/>:<Clock3 size={16}/>}</span><div><strong>{file.name}</strong><small><Clock3 size={13}/>{file.createdTime?dateTime(file.createdTime):'Tanggal tidak tersedia'} · {Math.ceil(Number(file.size??0)/1024)} KB · {file.verified?'Pernah diverifikasi':'Belum diperiksa'}</small></div><div className="native-drive-row-actions"><Button variant="outline" size="compact" disabled={busy} onClick={()=>void run(async()=>{setDownload(await drive.download(file.id));setDownloadedFileId(file.id);done(`Unduhan valid. Backup siap dipulihkan ke ${platform} QA.`);await refreshAfterAction()})}><Download size={14}/>Unduh &amp; periksa</Button>{download&&downloadedFileId===file.id&&<Button size="compact" disabled={busy} onClick={()=>void restore().catch(reason=>feedback.error(String(reason),'drive-operation'))}><RotateCcw size={14}/>Pulihkan</Button>}<Button variant="outline" size="compact" className="text-red-600 border-red-200 hover:bg-red-50" disabled={busy} aria-label={`Hapus backup ${file.name}`} onClick={()=>void removeBackup(file)}><Trash2 size={14}/>Hapus</Button></div></article>)}</div></section>}
    {!android&&<div className="native-drive-actions native-drive-local"><Button variant="outline" disabled={busy} onClick={()=>void run(async()=>{const path=await save({title:'Ekspor cadangan QA',defaultPath:backupFileName('NotaCopy-QA','notacopy'),filters:[{name:'Cadangan NotaCopy',extensions:['notacopy']}]});if(!path)return;await drive.exportLocal(path);done('File cadangan berhasil disimpan dan diperiksa.')})}><Download size={15}/>Ekspor .notacopy</Button><Button variant="outline" disabled={busy} onClick={()=>void restore(true).catch(reason=>feedback.error(String(reason),'drive-operation'))}><RotateCcw size={15}/>Pulihkan file lokal</Button></div>}
  </section>
}
