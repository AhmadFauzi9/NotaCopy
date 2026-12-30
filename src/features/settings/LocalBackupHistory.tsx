import {useState} from 'react'
import {Clock3,RefreshCw,RotateCcw,Trash2} from 'lucide-react'
import {Button} from '../../components/ui/button'
import {dateTime} from '../../lib/format'
import {BackupFileIcon} from './BackupFileIdentity'
export type BackupItem = { path: string; name: string; bytes: number; modifiedAtUnix: number | null; automatic: boolean; safety: boolean; valid: boolean }
const dateLabel=(seconds?:number|null)=>seconds?dateTime(new Date(seconds*1000).toISOString()):'Belum ada'
const sizeLabel=(bytes:number)=>bytes<1024*1024?`${Math.max(1,Math.round(bytes/1024))} KB`:`${(bytes/1024/1024).toFixed(1)} MB`
export function LocalBackupHistory({items,busy,onDelete,onRestore,onReload}:{items:BackupItem[];busy:boolean;onDelete:(item:BackupItem)=>void;onRestore?:(item:BackupItem)=>void;onReload?:()=>void}){
 const [filter,setFilter]=useState<'all'|'automatic'|'manual'|'safety'>('all')
 const counts={all:items.length,automatic:items.filter(i=>i.automatic).length,manual:items.filter(i=>!i.automatic&&!i.safety).length,safety:items.filter(i=>i.safety&&!i.automatic).length}
 const tabs:{key:typeof filter;label:string}[]=[{key:'all',label:'Semua'},{key:'automatic',label:'Otomatis'},{key:'manual',label:'Manual'},...(counts.safety||filter==='safety'?[{key:'safety' as const,label:'Pengaman'}]:[])]
 const visible=items.filter(item=>filter==='all'||filter==='automatic'&&item.automatic||filter==='manual'&&!item.automatic&&!item.safety||filter==='safety'&&item.safety&&!item.automatic)
 return <>
  <div className="backup-history-toolbar"><div className="backup-kind-filters" role="group" aria-label="Jenis cadangan lokal">{tabs.map(tab=><button data-action="neutral" type="button" key={tab.key} aria-pressed={filter===tab.key} onClick={()=>setFilter(tab.key)}>{tab.label} ({counts[tab.key]})</button>)}</div>{onReload&&<Button variant="outline" disabled={busy} onClick={onReload}><RefreshCw size={15}/>Muat ulang</Button>}</div>
  <div className="backup-history-list local-backup-list">{visible.map(item=><article className="backup-history-row local-backup-row" key={item.path}>
   <BackupFileIcon verified={item.valid} invalid={!item.valid}/>
   <div className="backup-file-details"><strong>{item.name}</strong><div className="backup-file-meta"><span><Clock3 size={13} aria-hidden="true"/>{dateLabel(item.modifiedAtUnix)}</span><span className="backup-kind-badge">{item.automatic?'Otomatis':item.safety?'Pengaman':'Manual'}</span></div><span className="backup-file-size">{sizeLabel(item.bytes)}</span>{!item.valid&&<small className="backup-invalid-note">Manifest tidak cocok atau tidak ada</small>}</div>
   <div className="backup-file-actions local-backup-actions">{onRestore&&<button data-action="neutral" type="button" className="backup-icon-action backup-restore-action" disabled={busy||!item.valid} aria-label={`Pulihkan backup ${item.name}`} title={!item.valid?'Cadangan belum lolos pemeriksaan':`Pulihkan ${item.name}`} onClick={()=>onRestore(item)}><span><RotateCcw size={20}/></span><small>Pulihkan</small></button>}<button data-action="destructive" type="button" className="backup-icon-action backup-delete-action" disabled={busy} aria-label={`Hapus backup ${item.name}`} onClick={()=>onDelete(item)}><span><Trash2 size={19}/></span><small>Hapus</small></button></div>
  </article>)}</div>
  {!visible.length&&<p className="backup-empty">Tidak ada cadangan pada kategori ini.</p>}
 </>
}
