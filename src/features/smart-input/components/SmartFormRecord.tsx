import type { ChatEntry } from '../domain/session'
import type { InvoiceDraftItem } from '../../../domain/invoiceSession'
import type { SmartCatalog } from '../domain/types'
import { itemCalculation } from '../../../domain/invoiceCalculation'
import { rupiah } from '../../../lib/format'
export function SmartFormRecord({entry,items,catalog,onEdit}:{entry:ChatEntry;items:InvoiceDraftItem[];catalog:SmartCatalog;onEdit:(id:string)=>void}){
  const record=entry.form!
  const item=items.find(i=>i.id===record.itemId)
  // Riwayat memakai pilihan/tarif saat dikonfirmasi, bukan menghitung ulang pesan lama.
  const snapshot=record.snapshot??(item?itemCalculation(item,catalog.services)?.snapshot:undefined)
  const proposal=record.proposal
  const service=catalog.services.find(s=>s.id===proposal.serviceId)
  const isUnit=proposal.customService?.kind==='unit'||service?.kind==='unit'
  const name=record.name??snapshot?.serviceName??service?.name??'Usulan layanan'
  const status=record.state==='cancelled'?'Dibatalkan':item?record.editItemId?'Diperbarui':'Berhasil ditambahkan':'Dihapus / diurungkan'
  const rows:{label:string;value:string}[]=[]
  if(proposal.itemName)rows.push({label:'Nama item',value:proposal.itemName})
  if(proposal.paperSize)rows.push({label:'Ukuran',value:proposal.paperSize})
  if(proposal.mode==='pages'){
    if(proposal.pages)rows.push({label:'Halaman',value:proposal.pages})
    if(proposal.copies)rows.push({label:'Rangkap',value:proposal.copies})
  }
  if(snapshot){
    rows.push({label:'Jumlah',value:`${snapshot.quantity} ${snapshot.unit}`})
    if(!isUnit&&snapshot.singleSidedSheets>0)rows.push({label:'Satu sisi',value:`${snapshot.singleSidedSheets} lembar`},{label:'Tarif satu sisi',value:`${rupiah(snapshot.unitPrice)} / lembar`})
    if(!isUnit&&snapshot.doubleSidedSheets>0)rows.push({label:'Dua sisi',value:`${snapshot.doubleSidedSheets} lembar`},{label:'Tarif dua sisi',value:`${rupiah(snapshot.duplexUnitPrice??0)} / lembar`})
    if(isUnit||!snapshot.singleSidedSheets&&!snapshot.doubleSidedSheets)rows.push({label:'Harga satuan',value:`${rupiah(snapshot.unitPrice)} / ${snapshot.unit}`})
    rows.push({label:'Subtotal',value:rupiah(snapshot.subtotal)})
    if(snapshot.discountAmount>0)rows.push({label:'Diskon item',value:rupiah(snapshot.discountAmount)})
  }else if(proposal.quantity)rows.push({label:'Jumlah',value:`${proposal.quantity} ${service?.unit??'lembar'}`})
  return <article className="smart-form-record" data-item-id={record.itemId} aria-label={`Ringkasan ${name}`}>
    <header><strong>{name}</strong><span className={`badge ${record.state==='cancelled'?'gray':item?'green':'red'}`}>{status}</span></header>
    <dl className="smart-record-fields">{rows.map(row=><div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>
    {item&&<button data-action="edit" type="button" className="smart-text-button" onClick={()=>onEdit(item.id)}>Edit Item</button>}
  </article>
}
