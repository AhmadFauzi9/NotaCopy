import '../../styles/transaction-status-tabs.css'
import {useState} from 'react'
import {Navigate,useLocation,useSearchParams} from 'react-router-dom'
import {BadgeCheck,FilePenLine,Layers3,Wallet,Trash2} from 'lucide-react'
import {InvoiceList} from './InvoiceList'
import {PaymentsPage} from '../payments/PaymentsPage'
import {transactionNavigation,type TransactionTab} from './transactionNavigation'
const tabs=[{id:'all',label:'Semua',icon:Layers3},{id:'piutang',label:'Piutang',icon:Wallet},{id:'paid',label:'Lunas',icon:BadgeCheck},{id:'draft',label:'Draft',icon:FilePenLine},{id:'trash',label:'Sampah',icon:Trash2}] as const
export function LegacyPaymentsRoute(){const location=useLocation();return <Navigate replace to='/transaksi?tab=piutang' state={location.state}/>}
export function TransactionWorkspace(){
 const [params,setParams]=useSearchParams(),location=useLocation()
 const {tab}=transactionNavigation(params,location.state as {filter?:string;tab?:string}|null)
 const [highlightedId,setHighlightedId]=useState('')
 const selectTab=(value:TransactionTab)=>{const next=new URLSearchParams(params);next.delete('filter');next.delete('status');next.set('tab',value);if(value!=='piutang')next.delete('group');setParams(next)}
 const navigation=<div className='order-status-filters transaction-status-tabs transaction-reference-tabs' role='tablist' aria-label='Transaksi dan pembayaran'>{tabs.map(({id,label,icon:Icon})=><button data-action='neutral' data-transaction-filter={label} type='button' role='tab' id={'transaction-tab-'+id} tabIndex={tab===id?0:-1} onKeyDown={event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const index=tabs.findIndex(item=>item.id===id),next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;const target=tabs[next]!.id;selectTab(target);requestAnimationFrame(()=>document.getElementById('transaction-tab-'+target)?.focus())}} aria-selected={tab===id} onClick={()=>selectTab(id)} key={id}><Icon size={16} aria-hidden='true'/><span>{label}</span></button>)}</div>
 return tab==='piutang'?<PaymentsPage afterHeading={navigation}/>:<InvoiceList onDuplicateCreated={id=>{setHighlightedId(id);selectTab('draft')}} highlightedId={highlightedId} key={tab} afterHeading={navigation} initialFilter={tab==='trash'?'trash':tab==='draft'?'Draft':tab==='paid'?'Lunas':'all'}/>
}
