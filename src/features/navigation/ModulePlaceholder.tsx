import { Link } from 'react-router-dom'
import { Construction, ArrowLeft } from 'lucide-react'
import { Button } from '../../components/ui/button'
export function ModulePlaceholder({ title, missing = false }: { title: string; missing?: boolean }) {
  return <section className="placeholder panel"><span className="empty-icon"><Construction size={32} /></span><span className="eyebrow">{missing ? '404' : 'SUBFASE BERIKUTNYA'}</span><header className="back-action-heading"><h1>{title}</h1><Button asChild variant="outline" className="header-back-icon"><Link to="/" aria-label="Kembali ke Dashboard" title="Kembali ke Dashboard"><ArrowLeft size={18}/></Link></Button></header><p>{missing ? 'Alamat ini belum tersedia. Kembali ke Dashboard untuk melanjutkan.' : 'Halaman ini disiapkan sebagai bagian dari alur NotaCopy. Fungsinya belum dibangun pada eksekusi pertama.'}</p>{!missing && <p>Pembuatan, pencetakan, backup, dan aktivasi belum tersedia.</p>}</section>
}
