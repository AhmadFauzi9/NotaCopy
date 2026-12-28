import {describe,it,expect} from 'vitest'
import type {Customer,Transaction} from '../../domain/models'
import {groupPaymentTransactions} from './paymentGroups'
const customer:Customer={id:'school',name:'Nama baru',kind:'Sekolah',active:true}
const note=(id:string,customerId?:string):Transaction=>({id,customerId,customer:'Nama lama',date:'2026-12-26T00:00:00Z',items:[{name:'Fotokopi',quantity:10,price:250}],discount:0,status:'Selesai',payments:[]})
const payment={id:'p',amount:1000,date:'2026-12-26',method:'Tunai' as const}
describe('Rekap dengan akses riwayat pembayaran',()=>{
 it('riwayat nota tertentu tidak menyertakan nota pelanggan yang lain',()=>{
  const rows=[note('a','school'),note('b','school')]
  expect(groupPaymentTransactions(rows,[customer],'a')[0]?.transactions.map(t=>t.id)).toEqual(['a'])
  expect(groupPaymentTransactions(rows,[customer])[0]?.transactions).toHaveLength(2)
  expect(groupPaymentTransactions(rows,[customer],'missing')).toEqual([])
 })
 it('menggunakan ID dan nama master terkini tanpa mengubah snapshot nama nota',()=>{const notes=[note('1','school'),note('2','school')];const before=structuredClone(notes);expect(groupPaymentTransactions(notes,[customer])).toMatchObject([{key:'school',name:'Nama baru',amount:5000,invoiceCount:2}]);expect(notes).toEqual(before)})
 it('nama sama dengan ID berbeda tetap terpisah',()=>{const other={...customer,id:'other'};expect(groupPaymentTransactions([note('1','school'),note('2','other')],[customer,other])).toHaveLength(2)})
 it('pembeli umum tidak digabung berdasarkan nama',()=>{const rows=groupPaymentTransactions([note('1'),note('2')],[]);expect(rows).toHaveLength(2);expect(rows.map(r=>r.key).sort()).toEqual(['nota:1','nota:2'])})
 it('riwayat lunas dan dibatalkan tetap tersedia tanpa menambah piutang aktif',()=>{const closed={...note('paid','school'),payments:[{...payment,amount:2500}]};const cancelled={...note('cancelled','school'),status:'Dibatalkan' as const,payments:[payment]};const rows=groupPaymentTransactions([closed,cancelled,note('unpaid','school')],[customer]);expect(rows[0]).toMatchObject({amount:2500,invoiceCount:1});expect(rows[0]?.transactions.map(t=>t.id)).toEqual(['paid','cancelled','unpaid'])})
 it('draft dan tempat sampah tidak muncul pada rekap maupun riwayat aktif',()=>{const draft={...note('draft'),draft:true};const deleted={...note('trash'),deletedAt:'2026-12-26T10:00:00Z'};expect(groupPaymentTransactions([draft,deleted],[])).toEqual([])})
 it('DP mengurangi piutang dan pembayaran batal tidak dihitung',()=>{const t={...note('partial'),payments:[payment,{...payment,id:'cancelled',amount:500,cancelled:true}]};expect(groupPaymentTransactions([t],[])[0]).toMatchObject({amount:1500,invoiceCount:1})})
})
