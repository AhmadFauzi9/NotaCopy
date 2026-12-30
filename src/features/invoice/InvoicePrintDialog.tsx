import {useEffect,useRef} from 'react'
import {Printer,X} from 'lucide-react'
import {Button} from '../../components/ui/button'
import {ModalBackdrop} from '../../components/ui/modal-backdrop'
import {useBackLayer} from '../../components/ui/useBackLayer'
import {createReceiptDocument} from '../../domain/receiptDocument'
import {useDemo} from '../../state/demo-context'
import {printReceipt} from '../../platform/receiptPrint'
import {ReceiptView} from '../receipt/ReceiptView'

/** Kanvas cetak dari Daftar Transaksi, terpisah dari informasi Detail Nota. */
export function InvoicePrintDialog({transactionId,onClose}:{transactionId:string;onClose:()=>void}){
 const {transactions,settings}=useDemo(),transaction=transactions.find(t=>t.id===transactionId)
 const requested=useRef(false)
 useBackLayer(true,onClose)
 useEffect(()=>{const frame=requestAnimationFrame(()=>{if(!requested.current){requested.current=true;printReceipt()}});return()=>cancelAnimationFrame(frame)},[transactionId])
 if(!transaction)return null
 return <ModalBackdrop className="preview-overlay" onDismiss={onClose}><section className="receipt-preview-modal" role="dialog" aria-modal="true" aria-label="Cetak nota"><div className="receipt-preview-body"><ReceiptView document={createReceiptDocument(transaction,settings)}/></div><footer className="modal-action-grid modal-footer-actions"><Button intent="document" onClick={()=>printReceipt()}><Printer size={16}/>Cetak</Button><Button intent="neutral" onClick={onClose}><X size={16}/>Tutup</Button></footer></section></ModalBackdrop>
}
