import {useEffect,useRef,useState} from 'react'
import {subscribeDriveChanges} from '../../platform/driveChanges'
import {CalendarClock,LoaderCircle} from 'lucide-react'
import {AppSelect} from '../../components/ui/app-select'
import {Button} from '../../components/ui/button'
import {InfoHint} from '../../components/ui/info-hint'
import {confirmDialog} from '../../platform/appDialog'
import {feedback} from '../../platform/feedback'
import {driveSchedule,type DriveScheduleAdapter,type DriveScheduleConfig,type DriveScheduleStatus} from '../../platform/driveSchedule'
import {dateTime} from '../../lib/format'
const defaults:DriveScheduleConfig={enabled:false,frequency:'daily',weekday:0,time:'21:00',background:false}
const labels:Record<string,string>={disabled:'Tidak aktif',waiting:'Menunggu jadwal',running:'Backup sedang berjalan',verified:'Backup terverifikasi',upToDate:'Data sudah dicadangkan',deferred:'Tertunda',failed:'Gagal — perlu diperiksa',reconnect:'Hubungkan ulang akun Google'}
export function DriveSchedulePanel({adapter=driveSchedule,connected=false,preview=false}:{adapter?:DriveScheduleAdapter;connected?:boolean;preview?:boolean}){
 const [status,setStatus]=useState<DriveScheduleStatus|null>(null),[config,setConfig]=useState(defaults),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const [readError,setReadError]=useState('')
 const savedConfig=useRef('')
 useEffect(()=>{
  let active=true,reading=false
  const read=async(reset=false)=>{if(reading)return;reading=true;try{const next=await adapter.status();if(active){setStatus(next);setReadError('');const key=JSON.stringify([next.config,next.email]);if(reset||key!==savedConfig.current)setConfig(next.config);savedConfig.current=key;if(['verified','upToDate'].includes(next.status))setError('')}}catch(reason){if(active)setReadError(String(reason))}finally{reading=false}}
  void read(true)
  const unsubscribe=subscribeDriveChanges(event=>{if(!active)return;if(event.status){setStatus(event.status);setReadError('');const key=JSON.stringify([event.status.config,event.status.email]);if(key!==savedConfig.current)setConfig(event.status.config);savedConfig.current=key;if(['verified','upToDate'].includes(event.status.status))setError('')}else{void read(event.kind==='account')}})
  const timer=window.setInterval(()=>void read(),5000)
  return()=>{active=false;window.clearInterval(timer);unsubscribe()}
 },[adapter,connected])
 const save=async()=>{
  if(config.enabled&&!await confirmDialog('Aktifkan backup Drive otomatis?',`Backup akan menggunakan akun Google yang sedang terhubung, ${config.frequency==='daily'?'setiap hari':'setiap minggu'} pukul ${config.time} waktu perangkat, ${config.background?'termasuk saat aplikasi ditutup normal. Windows memerlukan pengguna sudah login; Android dapat ditunda sistem dan tidak dijamin setelah force stop.':'selama aplikasi terbuka.'} Jadwal terlewat diperiksa kembali tanpa membuat backup ganda.`,'Setujui & simpan'))return
  setBusy(true);setError('');try{const next=await adapter.save(config);setStatus(next);setConfig(next.config);feedback.success('Pengaturan jadwal Drive tersimpan.','drive-schedule')}catch(reason){setError(String(reason));feedback.error(String(reason),'drive-schedule')}finally{setBusy(false)}
 }
 const retry=async()=>{setBusy(true);setError('');try{setStatus(await adapter.retry())}catch(reason){setError(String(reason))}finally{setBusy(false)}}
 return <section className="drive-schedule" aria-label="Jadwal backup Google Drive">
  <div className="drive-schedule-heading"><CalendarClock size={19}/><strong>Backup Drive otomatis</strong>{preview&&<small>Contoh terisolasi</small>}<span className="ml-auto"><InfoHint title="Backup Drive otomatis" message="Gunakan jadwal yang sama saat aplikasi terbuka atau ditutup normal. Android dapat ditunda sistem; Windows memerlukan pengguna sudah login. Akun yang diganti perlu persetujuan jadwal baru."/></span></div>
  <label className="drive-schedule-enable"><input type="checkbox" checked={config.enabled} onChange={e=>setConfig(c=>({...c,enabled:e.target.checked}))} disabled={busy||!status||(!connected&&!config.enabled)}/>Aktifkan jadwal backup</label>
  <label className="drive-schedule-enable"><input type="checkbox" checked={!!config.background} onChange={e=>setConfig(c=>({...c,background:e.target.checked}))} disabled={busy||!config.enabled}/>Jalankan juga saat aplikasi ditutup normal</label>
  <div className="drive-schedule-fields">
   <label><span>Frekuensi</span><AppSelect aria-label="Frekuensi backup" value={config.frequency} disabled={busy} onChange={e=>setConfig(c=>({...c,frequency:e.target.value as DriveScheduleConfig['frequency']}))}><option value="daily">Harian</option><option value="weekly">Mingguan</option></AppSelect></label>
   {config.frequency==='weekly'&&<label><span>Hari</span><AppSelect aria-label="Hari backup" value={config.weekday} disabled={busy} onChange={e=>setConfig(c=>({...c,weekday:Number(e.target.value)}))}>{['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'].map((day,i)=><option key={day} value={i}>{day}</option>)}</AppSelect></label>}
   <label><span>Jam lokal</span><input aria-label="Jam backup" type="time" value={config.time} required disabled={busy} onChange={e=>setConfig(c=>({...c,time:e.target.value}))}/></label>
   <Button disabled={busy||!status||!config.time} onClick={()=>void save()}>Simpan jadwal</Button>
  </div>
  {status&&<div className="drive-schedule-summary" role="status"><strong>{status.status==='running'&&<LoaderCircle className="animate-spin" size={15}/>} {labels[status.status]??'Menunggu pemeriksaan'}</strong><span>Terakhir terverifikasi: {status.lastVerifiedAt?dateTime(new Date(status.lastVerifiedAt*1000).toISOString()):'Belum ada'}</span>{status.config.enabled&&<span>Jadwal berikutnya: {status.nextAt?dateTime(status.nextAt):'Menunggu pemeriksaan'}</span>}{status.email&&<span>Akun jadwal: {status.email}</span>}{status.message&&<span>{status.message}</span>}{status.retryAt&&<span>Percobaan berikutnya: {dateTime(new Date(status.retryAt*1000).toISOString())}</span>}{status.blocked&&status.config.enabled&&<Button variant="outline" disabled={busy||!connected} onClick={()=>void retry()}>Periksa & coba lagi</Button>}</div>}
  {status?.config.background&&<p className="settings-inline-notice" role="status">{status.background?.message??'Status scheduler background sedang diperiksa.'} {status.background?.registered?'Terdaftar pada sistem.':'Belum terkonfirmasi aktif pada sistem.'}</p>}
  {(error||readError)&&<p role="alert" className="native-drive-feedback error">{error||readError}</p>}
 </section>
}
