import {Check,Clock3,Database,ShieldCheck,ShieldAlert} from 'lucide-react'

export function BackupFileIcon({drive=false,verified=false,invalid=false}:{drive?:boolean;verified?:boolean;invalid?:boolean}){
 return <span className={`backup-file-icon${drive?' is-drive':''}`} aria-hidden="true">
  {drive?<svg viewBox="0 0 48 42" width="30" height="28"><path fill="#0f9d58" d="M16 2h15L16 28H1Z"/><path fill="#fbbc04" d="m31 2 16 26H32L16 2Z"/><path fill="#4285f4" d="M1 28h46l-8 13H9Z"/></svg>:<Database size={27}/>}
  <span className={`backup-icon-state ${invalid?'is-invalid':verified?'is-verified':'is-pending'}`}>{invalid?<ShieldAlert size={12}/>:verified?<Check size={12}/>:<Clock3 size={11}/>}</span>
 </span>
}

export function BackupVerification({verified,failed=false}:{verified:boolean;failed?:boolean}){
 return <span className={`backup-verification ${failed?'is-invalid':verified?'is-verified':'is-pending'}`}><ShieldCheck size={13} aria-hidden="true"/>{failed?'Periksa ulang':verified?'Pernah diverifikasi':'Belum diperiksa'}</span>
}
