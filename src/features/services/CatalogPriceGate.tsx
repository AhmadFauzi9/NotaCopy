import type {ReactNode} from 'react'
import {Link} from 'react-router-dom'
import {Settings} from 'lucide-react'
import {Button} from '../../components/ui/button'
import {useDemo} from '../../state/demo-context'
import {unpricedActiveServices} from '../../domain/initialCatalog'

export function CatalogPriceGate({children}:{children:ReactNode}){
 const {services,loading,error}=useDemo()
 if(loading)return <main className="page-content" role="status">Memuat layanan…</main>
 if(error&&!services.length)return <main className="page-content"><p className="form-error" role="alert">{error}</p></main>
 const pending=unpricedActiveServices(services)
 if(!pending.length)return children
 return <main className="page-content"><section className="panel settings-form-section" role="status"><h2>Isi harga layanan terlebih dahulu</h2><p>Harga layanan default belum diisi. Atur harga di Layanan &amp; harga sebelum membuat nota pertama.</p><p>{pending.length} layanan belum lengkap. Isi tarif satu sisi dan dua sisi untuk fotocopy/print, atau tarif dasar untuk layanan satuan. Layanan yang tidak diperlukan dapat dihapus sesuai ketentuan penghapusan.</p><Button asChild><Link to="/layanan"><Settings size={16}/>Isi harga layanan</Link></Button></section></main>
}
