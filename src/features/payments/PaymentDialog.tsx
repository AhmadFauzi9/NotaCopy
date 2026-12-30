import {useLayoutEffect,useRef,useState} from 'react'
import {X,Wallet} from 'lucide-react'
import {Button} from '../../components/ui/button'
import {AppSelect} from '../../components/ui/app-select'
import {NumberInput} from '../../components/ui/number-input'
import {ModalBackdrop} from '../../components/ui/modal-backdrop'
import {useBackLayer} from '../../components/ui/useBackLayer'
import {debt,paid,total} from '../../domain/calculations'
import {isFinancialTransaction} from '../../domain/transactionLifecycle'
import type {Payment,Transaction} from '../../domain/models'
import {rupiah} from '../../lib/format'
import {useDemo} from '../../state/demo-context'

/** Empat akses, satu form dan satu operasi addPayment existing. */
export function PaymentDialog({transactionId,onClose,onSaved=onClose}:{transactionId:string;onClose:()=>void;onSaved?:()=>void}){
 const {transactions,addPayment,readTransaction,refresh,error}=useDemo()
 const fromContext=transactions.find(t=>t.id===transactionId)
 const [loaded,setLoaded]=useState<{context:Transaction|undefined;record:Transaction|undefined}>()
 const transaction=loaded&&loaded.context===fromContext?loaded.record:fromContext
 const current=useRef(fromContext),lock=useRef(false),requestId=useRef(crypto.randomUUID())
 useLayoutEffect(()=>{current.current=fromContext},[fromContext])
 const [mode,setMode]=useState<'full'|'partial'>('full'),[amount,setAmount]=useState('')
 const [method,setMethod]=useState<Payment['method']>('Tunai')
 const [date,setDate]=useState(()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`})
 const [busy,setBusy]=useState(false),[checking,setChecking]=useState(true),[message,setMessage]=useState('')
 const close=()=>{if(!lock.current)onClose()}
 useBackLayer(true,close)
 const reload=async():Promise<Transaction|undefined>=>{
  let latest:Transaction|undefined
  if(readTransaction)latest=await readTransaction(transactionId)
  else{await refresh?.();await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));latest=current.current}
  setLoaded({context:current.current,record:latest});return latest
 }
 useLayoutEffect(()=>{
  let active=true
  void reload().catch(()=>{if(active)setMessage('Data pembayaran belum dapat dimuat. Tutup lalu coba kembali.');return undefined}).finally(()=>{if(active)setChecking(false)})
  return()=>{active=false}
  // Identitas nota tetap selama satu sesi dialog. Provider memasok reader terbaru.
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[transactionId])
 const eligible=!!transaction&&isFinancialTransaction(transaction)&&debt(transaction)>0
 const value=mode==='full'&&transaction?debt(transaction):Number(amount)
 const at=new Date(date+'T12:00:00')
 const valid=eligible&&Number.isSafeInteger(value)&&value>0&&value<=debt(transaction)&&!Number.isNaN(at.getTime())&&['Tunai','Transfer'].includes(method)
 const submit=async()=>{
  if(lock.current||checking||!valid||!transaction)return
  lock.current=true;setBusy(true);setMessage('')
  const reviewedDebt=debt(transaction)
  try{
   const latest=await reload()
   if(!latest||!isFinancialTransaction(latest)||debt(latest)<=0){setMessage('Nota sudah lunas atau tidak dapat menerima pembayaran.');return}
   if(debt(latest)!==reviewedDebt){setMessage('Sisa tagihan berubah. Periksa kembali nominal sebelum menyimpan.');return}
   if(value>debt(latest)){setMessage('Nominal melebihi sisa tagihan terbaru.');return}
   if(await addPayment({transactionId,payment:{id:requestId.current,amount:value,date:at.toISOString(),method}}))onSaved()
  }catch{setMessage('Pembayaran belum dapat disimpan. Periksa data dan coba lagi.')}
  finally{lock.current=false;setBusy(false)}
 }
 return <ModalBackdrop className="preview-overlay" onDismiss={close}><section className="payment-dialog" role="dialog" aria-modal="true" aria-label="Catat pembayaran">
  <header><div><h2><Wallet size={20}/>Catat pembayaran</h2><p>{transaction?.customer??'Nota'} / {transactionId}</p></div><Button intent="neutral" aria-label="Tutup pembayaran" title="Tutup pembayaran" disabled={busy} onClick={close}><X size={18}/></Button></header>
  <div className="payment-dialog-body">
   {transaction&&<dl className="payment-dialog-summary"><div><dt>Total tagihan</dt><dd>{rupiah(total(transaction))}</dd></div><div><dt>Sudah dibayar</dt><dd>{rupiah(paid(transaction))}</dd></div><div><dt>Sisa tagihan</dt><dd>{rupiah(debt(transaction))}</dd></div></dl>}
   {checking&&<p role="status">Memeriksa pembayaran terbaru...</p>}
   {!checking&&!eligible&&<p role="alert">Nota ini sudah lunas atau tidak dapat menerima pembayaran.</p>}
   <fieldset disabled={busy||checking||!eligible} className="payment-dialog-fields">
    <fieldset className="payment-choice"><legend>Pembayaran tambahan</legend><label><input type="radio" name="additional-mode" checked={mode==='full'} onChange={()=>setMode('full')}/>Lunasi</label><label><input type="radio" name="additional-mode" checked={mode==='partial'} onChange={()=>{setMode('partial');setAmount('')}}/>Sebagian</label></fieldset>
    <label className="field"><span>Nominal pembayaran (Rp)</span><NumberInput aria-label="Nominal pembayaran" disabled={mode==='full'} min="1" max={transaction?debt(transaction):0} step="1" value={mode==='full'?String(value||0):amount} onChange={e=>setAmount(e.target.value)}/></label>
    <div className="calc-two-fields"><label className="field"><span>Tanggal</span><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label className="field"><span>Metode</span><AppSelect value={method} onChange={e=>setMethod(e.target.value as Payment['method'])}><option>Tunai</option><option>Transfer</option></AppSelect></label></div>
   </fieldset>
   {transaction&&<p>Sisa setelah pembayaran: {rupiah(Math.max(0,debt(transaction)-(value||0)))}</p>}
   {!valid&&eligible&&!checking&&<p role="alert">Isi nominal Rupiah positif, maksimal sisa tagihan.</p>}{(message||error)&&<p role="alert">{message||error}</p>}
  </div>
  <footer className="modal-action-grid modal-footer-actions"><Button intent="neutral" disabled={busy} onClick={close}><X size={16}/>Batal</Button><Button intent="payment" emphasis="primary" disabled={busy||checking||!valid} aria-busy={busy} onClick={()=>void submit()}><Wallet size={16}/>{busy?'Menyimpan...':'Simpan pembayaran'}</Button></footer>
 </section></ModalBackdrop>
}
