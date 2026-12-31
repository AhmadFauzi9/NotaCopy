import {useState} from 'react'
import {ModalBackdrop} from '../../components/ui/modal-backdrop'
import {AppSelect} from '../../components/ui/app-select'
import {Button} from '../../components/ui/button'
import {useBackLayer} from '../../components/ui/useBackLayer'
import {operationalOrderStatus,type OperationalOrderStatus} from '../../domain/orderWorkflow'
import type {Transaction} from '../../domain/models'

export function OrderStatusDialog({transaction,busy,onClose,onSave}:{transaction:Transaction;busy:boolean;onClose:()=>void;onSave:(status:Exclude<OperationalOrderStatus,'Dibatalkan'>)=>Promise<boolean>}){
 const [status,setStatus]=useState(operationalOrderStatus(transaction.status) as Exclude<OperationalOrderStatus,'Dibatalkan'>)
 useBackLayer(true,()=>{if(!busy)onClose()})
 return <ModalBackdrop className="preview-overlay" onDismiss={()=>{if(!busy)onClose()}}><section className="payment-dialog order-status-dialog" role="dialog" aria-modal="true" aria-label="Ubah status pesanan">
  <header><div><h2>Ubah status pesanan</h2><p>{transaction.id} · {transaction.customer}</p></div></header>
  <div className="payment-dialog-body"><label className="field"><span>Status pengerjaan</span><AppSelect aria-label="Status pengerjaan manual" disabled={busy} value={status} onChange={e=>setStatus(e.target.value as typeof status)}><option>Dalam proses</option><option>Selesai</option><option value="Sudah diambil">Diambil</option></AppSelect></label><p className="text-xs text-slate-500">Perubahan ini tidak mencatat pembayaran. Pembatalan nota tersedia sebagai tindakan terpisah.</p></div>
  <footer className="modal-action-grid modal-footer-actions px-4 py-3"><Button variant="outline" disabled={busy} onClick={onClose}>Batal</Button><Button disabled={busy||status===operationalOrderStatus(transaction.status)} onClick={()=>void onSave(status)}>{busy?'Menyimpan...':'Simpan status'}</Button></footer>
 </section></ModalBackdrop>
}
