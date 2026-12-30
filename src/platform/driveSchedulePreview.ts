import type {DriveScheduleAdapter,DriveScheduleStatus} from './driveSchedule'
/** Development only: no credentials, Google requests, native storage or business data. */
export function createDriveSchedulePreview():DriveScheduleAdapter{
 let state:DriveScheduleStatus={config:{enabled:false,frequency:'daily',weekday:0,time:'21:00'},status:'disabled',message:'',attempts:0,blocked:false}
 const copy=()=>structuredClone(state)
 return {status:async()=>copy(),save:async config=>{const now=new Date(),next=new Date(now);const [hour,minute]=config.time.split(':').map(Number);next.setHours(hour,minute,0,0);while(next<=now||(config.frequency==='weekly'&&(next.getDay()+6)%7!==config.weekday))next.setDate(next.getDate()+1);state={...state,config:structuredClone(config),email:'akun-contoh@example.invalid',status:config.enabled?'waiting':'disabled',message:'Pratinjau saja; tidak ada upload.',background:config.background?{platform:'Pratinjau',registered:false,message:'Pratinjau browser tidak mendaftarkan Task Scheduler atau WorkManager.'}:undefined,nextAt:next.toISOString()};return copy()},tick:async()=>copy(),retry:async()=>copy()}
}
