import { Link } from 'react-router-dom'
import { Construction, ArrowLeft } from 'lucide-react'
import { Button } from '../../components/ui/button'
export function ModulePlaceholder({ title, missing = false }: { title: string; missing?: boolean }) {
  return <section className="placeholder panel"><span className="empty-icon"><Construction size={32} /></span><span className="eyebrow">{missing ? '404' : 'SUBFASE BERIKUTNYA'}</span><h1>{title}</h1><p>{missing ? 'Alamat ini belum tersedia. Kembali ke Dashboard untuk melanjutkan.' : 'Halaman ini disiapkan sebagai bagian dari alur NotaCopy. Fungsinya belum dibangun pada eksekusi pertama.'}</p>{!missing && <p>Pembuatan, pencetakan, backup, dan aktivasi belum tersedia.</p>}<Button asChild variant="outline"><Link to="/"><ArrowLeft size={16} />Kembali ke Dashboard</Link></Button></section>
}
