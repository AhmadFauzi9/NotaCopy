import type {OrderStatus} from './models'
export type OperationalOrderStatus=Exclude<OrderStatus,'Menunggu'>
/** Interpretasi saja: nilai asli dan riwayat lama tidak ditulis ulang. */
export const operationalOrderStatus=(status:OrderStatus):OperationalOrderStatus=>status==='Menunggu'?'Dalam proses':status
export const isUnfinishedOrder=(status:OrderStatus)=>operationalOrderStatus(status)==='Dalam proses'
export const deferredOrderStatus=(deferred:boolean):OrderStatus=>deferred?'Dalam proses':'Selesai'
