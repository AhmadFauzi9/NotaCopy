import { describe,expect,it } from 'vitest'
import { summarizeReceivables } from './receivables'
import type { Customer,Transaction } from './models'
const customer:Customer={id:'school-1',name:'Sekolah Contoh',kind:'Sekolah',active:true}
const invoice=(id:string,customerId?:string):Transaction=>({id,customerId,customer:'Sekolah Contoh',date:'2026-12-25T00:00:00.000Z',items:[{name:'Print',quantity:2,price:1000}],discount:0,status:'Menunggu',payments:[],})
describe('Rekap piutang pelanggan',()=>{
 it('menggabungkan hanya ID pelanggan yang sama dan memisahkan nota anonim',()=>{const rows=summarizeReceivables([invoice('n1','school-1'),invoice('n2','school-1'),invoice('n3')],[customer]);expect(rows).toHaveLength(2);expect(rows[0]).toMatchObject({key:'school-1',invoiceCount:2,amount:4000});expect(rows[1]?.key).toBe('nota:n3')})
 it('menghitung pembayaran valid dan mengecualikan nota lunas/batal',()=>{const partial=invoice('n4','school-1');partial.payments=[{id:'p',amount:1000,date:'2026-12-25',method:'Tunai'}];const cancelled=invoice('n5');cancelled.status='Dibatalkan';expect(summarizeReceivables([partial,cancelled],[customer])[0]?.amount).toBe(1000)})
})
