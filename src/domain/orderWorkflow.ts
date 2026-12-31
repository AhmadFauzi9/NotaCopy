import type {OrderStatus,Transaction} from './models'
import {assertTransactionUpdate} from './transactionPolicy'
import {isTrashed} from './transactionLifecycle'
import {operationalOrderStatus,isUnfinishedOrder,type OperationalOrderStatus} from './orderStatus'
export {operationalOrderStatus,isUnfinishedOrder,deferredOrderStatus,type OperationalOrderStatus} from './orderStatus'

export type OrderTab='Semua'|'Dalam proses'|'Selesai'|'Sudah diambil'|'Dibatalkan'
export const orderProgress=(status:OrderStatus)=>isUnfinishedOrder(status)?{status:'Selesai' as const,label:'Tandai selesai'}:status==='Selesai'?{status:'Sudah diambil' as const,label:'Tandai diambil'}:null
export function orderTabFromNavigation(params:URLSearchParams,state?:{filter?:string;status?:string;tab?:string}|null):OrderTab{
 const value=(params.get('tab')??params.get('status')??params.get('filter')??state?.tab??state?.status??state?.filter??'Proses').trim().toLocaleLowerCase('id-ID')
 if(['semua','all'].includes(value))return 'Semua'
 if(['selesai','completed','ready'].includes(value))return 'Selesai'
 if(['diambil','sudah diambil','collected'].includes(value))return 'Sudah diambil'
 if(['batal','dibatalkan','cancelled'].includes(value))return 'Dibatalkan'
 return 'Dalam proses'
}
const timestamp=(value?:string)=>{const parsed=value?Date.parse(value):NaN;return Number.isFinite(parsed)?parsed:Infinity}
export function selectOrders(transactions:Transaction[],tab:OrderTab,query:string):Transaction[]{
 const text=query.trim().toLocaleLowerCase('id-ID')
 return transactions.filter(t=>!t.draft&&!isTrashed(t)&&(tab==='Semua'||operationalOrderStatus(t.status)===tab)&&`${t.id} ${t.customer??''}`.toLocaleLowerCase('id-ID').includes(text)).sort((a,b)=>{
  if(!!a.pinned!==!!b.pinned)return a.pinned?-1:1
  if(isUnfinishedOrder(a.status)&&isUnfinishedOrder(b.status)){
   const ad=timestamp(a.deadline),bd=timestamp(b.deadline)
   if(ad!==bd)return ad<bd?-1:1
   return a.date.localeCompare(b.date)||a.id.localeCompare(b.id)
  }
  // Pada Semua, antrean operasional mendahului riwayat agar comparator tetap transitif.
  if(tab==='Semua'&&isUnfinishedOrder(a.status)!==isUnfinishedOrder(b.status))return isUnfinishedOrder(a.status)?-1:1
  return b.date.localeCompare(a.date)||a.id.localeCompare(b.id)
 })
}
export function changeOrderStatus(current:Transaction,status:Exclude<OperationalOrderStatus,'Dibatalkan'>,at:string,eventId:string):Transaction{
 if(current.draft||isTrashed(current)||current.status==='Dibatalkan')throw new Error('Status nota ini tidak dapat diubah.')
 if(operationalOrderStatus(current.status)===status)return current
 const next:Transaction={...current,status,
  completedAt:status==='Dalam proses'?undefined:current.completedAt??at,
  collectedAt:status==='Sudah diambil'?at:undefined,
  history:[...(current.history??[]),{id:eventId,date:at,type:'status-pesanan',description:`Status pesanan: ${current.status} → ${status}`,before:current.status,after:status}]}
 assertTransactionUpdate(current,next)
 return next
}
