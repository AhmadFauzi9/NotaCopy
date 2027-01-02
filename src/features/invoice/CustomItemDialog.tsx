import { useRef, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { ModalBackdrop } from '../../components/ui/modal-backdrop'
import { Button } from '../../components/ui/button'
import { AppSelect } from '../../components/ui/app-select'
import { NumberInput } from '../../components/ui/number-input'
import { useBackLayer } from '../../components/ui/useBackLayer'
import { createCustomItem, customItemUnits, type CustomItemInput } from '../../domain/customItem'
import { rupiah } from '../../lib/format'

export function CustomItemDialog({onClose,onAdd}:{onClose:()=>void;onAdd:(input:CustomItemInput)=>Promise<boolean>}) {
  const [form,setForm]=useState<CustomItemInput>({itemType:'goods',name:'',quantity:'1',unit:'pcs',price:'',saveToCatalog:false})
  const [error,setError]=useState(''),[busy,setBusy]=useState(false),lock=useRef(false)
  const close=()=>{if(!lock.current)onClose()}
  useBackLayer(true,close)
  const patch=(change:Partial<CustomItemInput>)=>{setForm(current=>({...current,...change}));setError('')}
  let subtotal:number|null=null
  try{subtotal=createCustomItem(form,'preview',[]).subtotal}catch{/* Subtotal hanya ditampilkan setelah domain menerima seluruh isian. */}
  const commit=async()=>{
    if(lock.current)return
    lock.current=true;setBusy(true);setError('')
    try{if(await onAdd(form))onClose()}catch(failure){setError(failure instanceof Error?failure.message:'Item belum berhasil ditambahkan.')}
    finally{lock.current=false;setBusy(false)}
  }
  return <ModalBackdrop className="preview-overlay" onDismiss={close}><section className="preview-paper custom-item-dialog" role="dialog" aria-modal="true" aria-label="Item custom dan ATK">
    <header className="custom-item-header">
      <h2>Item custom / ATK</h2>
      <p className="custom-item-subtitle">Tambahkan barang atau jasa ke nota ini. Tidak mengelola stok.</p>
    </header>
    <form onSubmit={event=>{event.preventDefault();void commit()}} className="custom-item-form">
      <fieldset disabled={busy} className="custom-item-body border-0 min-w-0">
        <label className="field"><span>Nama barang / jasa</span><input autoFocus maxLength={160} placeholder="Contoh: Map plastik / Jilid" value={form.name} onChange={event=>patch({name:event.target.value})}/></label>
        <div className="calc-two-fields"><label className="field"><span>Jenis</span><AppSelect value={form.itemType} onChange={event=>patch({itemType:event.target.value as CustomItemInput['itemType']})}><option value="goods">Barang</option><option value="service">Jasa</option></AppSelect></label><label className="field"><span>Satuan</span><AppSelect value={form.unit} onChange={event=>patch({unit:event.target.value})}>{customItemUnits.map(unit=><option key={unit}>{unit}</option>)}</AppSelect></label></div>
        <div className="calc-two-fields"><label className="field"><span>Jumlah</span><NumberInput aria-label="Jumlah item custom" min="1" step="1" value={form.quantity} onChange={event=>patch({quantity:event.target.value})}/></label><label className="field"><span>Harga satuan (Rp)</span><NumberInput aria-label="Harga item custom" placeholder="0" min="0" step="1" value={form.price} onChange={event=>patch({price:event.target.value})}/></label></div>
        <p role="status" className="custom-item-subtotal"><span>Subtotal</span><strong className={subtotal!==null?'is-ready':'is-pending'}>{subtotal!==null?rupiah(subtotal):'Lengkapi isian dengan benar'}</strong></p>
        <div className="custom-item-save-box">
          <label className="custom-item-save-toggle"><input type="checkbox" checked={form.saveToCatalog} onChange={event=>patch({saveToCatalog:event.target.checked})}/><span>Simpan ke daftar layanan</span></label>
          <small className="custom-item-save-hint">Jika tidak dicentang, item hanya disimpan bersama nota ini.</small>
        </div>
        {error&&<p role="alert" className="form-error">{error}</p>}
      </fieldset>
      <div className="invoice-actions custom-item-footer"><Button type="button" variant="outline" onClick={close}><X size={16}/>Batal</Button><Button type="submit" disabled={busy} aria-busy={busy}><Plus size={16}/>{busy?'Menambahkan...':'Tambah ke nota'}</Button></div>
    </form>
  </section></ModalBackdrop>
}
