import {AppSelect} from '../../components/ui/app-select'
import {NumberInput} from '../../components/ui/number-input'
import {SidednessChoice} from '../../components/ui/SidednessChoice'
import type {InvoiceDraftItem} from '../../domain/invoiceSession'
import type {PaperSize,Service} from '../../domain/models'
import {changeItemPages} from '../../domain/transactionEditing'
import {usePaperLabel} from '../../components/ui/use-paper-label'

/** Susunan ringkas manual; konversi lembar/halaman tetap memakai proses existing. */
export function ManualInvoiceFields({item,service,services,paperSizes,index,onPatch}:{item:InvoiceDraftItem;service:Service;services:Service[];paperSizes:PaperSize[];index:number;onPatch:(patch:Partial<InvoiceDraftItem>)=>void}){
 const paperLabel=usePaperLabel()
 const fromPages=item.mode==='pages'&&Number(item.pages)>0
 const amount=fromPages?item.copies:item.sidedness==='duplex'?item.doubleQuantity:item.quantity
 if(service.kind==='unit')return <label className="field manual-unit-quantity"><span>Jumlah ({service.unit})</span><NumberInput aria-label={`Jumlah item ${index}`} emptyAsZero min="1" step="1" value={item.quantity} onChange={event=>onPatch({quantity:event.target.value})}/></label>
 return <div className="manual-item-fields">
  <label className="field"><span>Kertas</span><AppSelect aria-label={`Kertas item ${index}`} value={item.customService?item.paperSize:service.id} onChange={event=>onPatch(item.customService?{paperSize:event.target.value}:{serviceId:event.target.value,customService:undefined,freePriceConfirmation:undefined})}>
   {item.customService?paperSizes.filter(p=>p.active).map(p=><option key={p.id} value={p.name}>{paperLabel(p.name)}</option>):<>{!services.some(s=>s.active&&s.id===service.id)&&<option value={service.id}>{service.name}</option>}{services.filter(s=>s.active&&!s.itemType&&s.kind!=='unit').map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</>}
  </AppSelect></label>
  <label className="field"><span>{fromPages?'Rangkap':'Lembar'}</span><NumberInput aria-label={`Jumlah item ${index}`} emptyAsZero min="1" step="1" value={amount} onChange={event=>{const value=event.target.value;onPatch(fromPages?{copies:value}:item.sidedness==='duplex'?{doubleQuantity:value,quantity:'0'}:{quantity:value,doubleQuantity:'0'})}}/></label>
  <SidednessChoice compact label="Sisi" name={`manual-item-sidedness-${item.id}`} value={item.sidedness} onChange={sidedness=>onPatch(fromPages?{sidedness}:sidedness==='duplex'?{sidedness,doubleQuantity:amount||'1',quantity:'0'}:{sidedness,quantity:amount||'1',doubleQuantity:'0'})}/>
  <label className="field"><span>Halaman</span><NumberInput aria-label={`Halaman item ${index}`} emptyAsZero min="1" step="1" placeholder="Opsional" value={item.pages} onChange={event=>onPatch(changeItemPages(item,event.target.value))}/></label>
  {fromPages&&<p className="manual-pages-help" role="status">{item.pages} halaman × {item.copies||'?'} rangkap.</p>}
 </div>
}
