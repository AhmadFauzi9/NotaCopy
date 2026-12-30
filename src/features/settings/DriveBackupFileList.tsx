import {Clock3,Download,RotateCcw,Trash2} from 'lucide-react'
import {Button} from '../../components/ui/button'
import {dateTime} from '../../lib/format'
import {BackupFileIcon,BackupVerification} from './BackupFileIdentity'

export interface DriveHistoryItem {id:string;name:string;size?:string;createdTime?:string;verified?:boolean;verificationFailed?:boolean}
export function DriveBackupFileList({files,busy,onDownload,onRestore,onDelete}:{files:DriveHistoryItem[];busy:boolean;onDownload:(id:string)=>void;onRestore?:(id:string)=>void;onDelete:(id:string)=>void}){
 return <div className="backup-history-list drive-backup-list">{files.map(file=><article className={`backup-history-row drive-backup-row ${onRestore?'native-drive-row':'drive-file-row'}`} key={file.id}>
  <BackupFileIcon drive verified={file.verified} invalid={file.verificationFailed}/>
  <div className="backup-file-details"><strong>{file.name}</strong><div className="backup-file-meta"><span><Clock3 size={13} aria-hidden="true"/>{file.createdTime?dateTime(file.createdTime):'Tanggal tidak tersedia'} · {Math.ceil(Number(file.size??0)/1024)} KB</span><BackupVerification verified={!!file.verified} failed={file.verificationFailed}/></div></div>
  <div className="backup-file-actions drive-backup-actions"><Button variant="outline" className="backup-download-action" disabled={busy} aria-label={`Unduh & periksa backup ${file.name}`} onClick={()=>onDownload(file.id)}><Download size={16}/>Unduh &amp; periksa</Button>{onRestore&&<button data-action="document" type="button" className="backup-inline-restore" disabled={busy} aria-label={`Pulihkan backup ${file.name}`} title="File diunduh dan diperiksa kembali sebelum pemulihan" onClick={()=>onRestore(file.id)}><RotateCcw size={18}/>Pulihkan</button>}<button data-action="destructive" type="button" className="backup-inline-delete" disabled={busy} aria-label={`Hapus backup ${file.name}`} title="Hapus backup" onClick={()=>onDelete(file.id)}><Trash2 size={18}/></button></div>
 </article>)}</div>
}
