import {useState} from 'react'
import {mergeRestoreRecords} from '../../domain/restoreMerge'
import {rupiah} from '../../lib/format'
import {Button} from '../../components/ui/button'

const backup=[{id:'QA-001',name:'Nota lama',total:1000,paid:1000,draft:false},{id:'QA-002',name:'Nota hanya di backup',total:500,paid:0,draft:false}]
const current=[{id:'QA-001',name:'Nota lama sudah diedit',total:1500,paid:1500,draft:false},{id:'QA-003',name:'Nota baru setelah backup',total:700,paid:700,draft:false},{id:'Draft QA',name:'Draft baru setelah backup',total:300,paid:0,draft:true}]
export function RestoreMergePreview(){
 const [show,setShow]=useState(false)
 const rows=show?mergeRestoreRecords(current,backup):current
 return <section className="restore-merge-preview" aria-label="Contoh aturan pemulihan">
  <h4>Contoh pemulihan</h4><p>Contoh QA saja; data aplikasi tidak diubah. Backup berisi QA-001 senilai Rp1.000 dan QA-002. Di aplikasi, QA-001 sudah menjadi Rp1.500 serta ada nota dan draft baru.</p>
  <Button variant="outline" onClick={()=>setShow(value=>!value)}>{show?'Lihat kondisi sebelum pemulihan':'Coba contoh pemulihan'}</Button>
  <div className="restore-preview-records">{rows.map(row=><article key={row.id}><div><strong>{row.id}</strong><small>{row.name}</small></div><div><span>{rupiah(row.total)}</span><small>{row.draft?'Draft':`Dibayar ${rupiah(row.paid)}`}</small></div></article>)}</div>
  {show&&<p role="status" className="settings-inline-notice">QA-002 ditambahkan. QA-001 tetap Rp1.500 dan lunas. Nota baru serta draft tetap ada; pembayaran tidak digandakan.</p>}
 </section>
}
