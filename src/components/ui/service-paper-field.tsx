import { LockKeyhole } from 'lucide-react'
import { usePaperLabel } from './use-paper-label'

export function ServicePaperField({paper}:{paper:string}) {
 const paperLabel=usePaperLabel()
 return <div className="field"><span>Ukuran kertas</span><div className="service-paper-value" aria-label="Ukuran kertas sesuai layanan"><span>{paper?paperLabel(paper):'Ukuran layanan belum tersedia'}</span><LockKeyhole size={14} aria-label="Diatur melalui Daftar Layanan"/></div></div>
}
