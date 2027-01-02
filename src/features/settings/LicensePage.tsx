import {PageBackButton} from '../../components/ui/page-back-button'
import { useState } from 'react'
import { AppIcon } from '../../components/ui/app-icon'
import { Button } from '../../components/ui/button'

export function LicensePage({embedded=false}:{embedded?:boolean}) {
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('Status lisensi: Basic demo aktif (simulasi).')
  return <main className="page-content license-page">
    <div className="page-heading"><div><div className="eyebrow">LISENSI DEMO</div><h1>Basic & Pro</h1><p>Sekali bayar, tanpa langganan wajib.</p></div>{!embedded&&<PageBackButton fallback="/pengaturan"/>}</div>
    <div className="license-grid">
      <section className="panel license-package"><div className="license-package-heading"><span className="license-package-icon"><AppIcon name="receipt"/></span><h2>Basic</h2><span className="badge blue">Simulasi</span></div><div className="license-price">Rp49.000 <span>sekali bayar</span></div><p>Nota, transaksi offline, dan cadangan lokal.</p><strong>Basic demo aktif</strong></section>
      <section className="panel license-package"><div className="license-package-heading"><span className="license-package-icon"><AppIcon name="key"/></span><h2>Pro</h2><span className="badge gray">Direncanakan</span></div><p>Fitur Basic dengan cadangan Google Drive setelah integrasi tersedia.</p><strong>Belum diaktifkan</strong></section>
    </div>
    <section className="panel license-comparison"><h2>Perbandingan fitur</h2><div className="table-scroll"><table><thead><tr><th>Fitur</th><th>Basic</th><th>Pro</th></tr></thead><tbody><tr><td>Nota dan transaksi lokal</td><td>Ya</td><td>Ya</td></tr><tr><td>Cadangan lokal otomatis</td><td>Ya</td><td>Ya</td></tr><tr><td>Google Drive (direncanakan)</td><td>—</td><td>Ya</td></tr></tbody></table></div></section>
    <section className="panel license-form">
      <h2>Aktivasi simulasi</h2>
      <p>Kode ini hanya untuk mencoba tampilan. Tidak mengaktifkan lisensi nyata.</p>
      <div className="license-code-row"><label className="field"><span>Kode aktivasi demo</span><input value={code} onChange={e => setCode(e.target.value)} placeholder="Masukkan kode contoh"/></label>
      <Button onClick={() => setMessage(code.trim() ? 'Kode diterima oleh simulasi saja; lisensi belum diaktifkan.' : 'Masukkan kode untuk mencoba simulasi.')}><AppIcon name="key"/>Uji kode</Button></div>
      <p role="status">{message}</p>
    </section>
  </main>
}
