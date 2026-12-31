import {describe,it,expect} from 'vitest'
import type {Transaction,Customer} from '../../domain/models'
import {selectReceivableTransactions,receivableScopeTotals,defaultReceivableFilters as defaults} from './receivableView'
import {groupPaymentTransactions} from './paymentGroups'
const customers:Customer[]=[{id:'a',name:'Sama',kind:'Pelanggan',active:true},{id:'b',name:'Sama',kind:'Pelanggan',active:true}]
const note=(id:string,customerId='a',amount=10000):Transaction=>({id,customerId,customer:'Snapshot',date:'2026-12-30T10:00:00Z',status:'Menunggu',discount:0,items:[{name:'Print',quantity:1,price:amount}],payments:[]})
const pay=(amount:number,cancelled=false)=>({id:'p',amount,cancelled,date:'2026-12-30',method:'Tunai' as const})
const rows=[note('unpaid'),{...note('partial'),payments:[pay(3000),{...pay(1000,true),id:'void'}]},{...note('paid'),payments:[pay(10000)]},{...note('draft'),draft:true},{...note('cancelled'),status:'Dibatalkan' as const},{...note('trash'),deletedAt:'2026-12-30'},note('other','b')]
describe('Piutang dengan sumber dan filter bersama',()=>{
 it('default hanya nota finansial bersisa; draft/batal/sampah/lunas dikecualikan',()=>expect(selectReceivableTransactions(rows,customers,defaults).map(t=>t.id).sort()).toEqual(['other','partial','unpaid']))
 it('riwayat mempertahankan lunas dan batal tanpa draft/sampah',()=>expect(selectReceivableTransactions(rows,customers,{...defaults,view:'all'}).map(t=>t.id).sort()).toEqual(['cancelled','other','paid','partial','unpaid']))
 it('nama sama dengan ID berbeda tetap menjadi dua kelompok',()=>expect(groupPaymentTransactions(selectReceivableTransactions(rows,customers,defaults),customers).map(g=>g.key).sort()).toEqual(['a','b']))
 it('pencarian nomor memilih satu nota dan nama master memilih identitas yang cocok',()=>{expect(selectReceivableTransactions(rows,customers,{...defaults,search:'PARTIAL'}).map(t=>t.id)).toEqual(['partial']);expect(selectReceivableTransactions(rows,customers,{...defaults,search:'Sama'})).toHaveLength(3)})
 it('total Pelanggan dan Nota konsisten dan pembayaran batal diabaikan',()=>{const selected=selectReceivableTransactions(rows,customers,defaults),groups=groupPaymentTransactions(selected,customers);expect(receivableScopeTotals(selected)).toEqual({total:30000,paid:3000,remaining:27000});expect(groups.reduce((sum,g)=>sum+g.amount,0)).toBe(27000)})
 it('pelunasan mengeluarkan nota dan kelompok dari daftar aktif tanpa membuang riwayat',()=>{const one=note('one');const final={...one,payments:[pay(10000)]};expect(selectReceivableTransactions([final],customers,defaults)).toEqual([]);expect(selectReceivableTransactions([final],customers,{...defaults,view:'all'})).toHaveLength(1)})
 it('filter status dan tanggal dipakai sebelum kedua pengelompokan',()=>{expect(selectReceivableTransactions(rows,customers,{...defaults,order:'Selesai'})).toEqual([]);expect(selectReceivableTransactions(rows,customers,{...defaults,from:'2026-12-31'})).toEqual([]);expect(selectReceivableTransactions(rows,customers,{...defaults,to:'2026-12-29'})).toEqual([])})
 it('sisa tidak negatif dan source tidak dimutasi',()=>{const input=[{...note('over'),payments:[pay(11000)]},...rows],before=structuredClone(input);expect(receivableScopeTotals(input).remaining).toBeGreaterThanOrEqual(0);selectReceivableTransactions(input,customers,defaults);expect(input).toEqual(before)})
 it('cakupan riwayat finansial tidak menghitung nilai nota batal',()=>expect(receivableScopeTotals(selectReceivableTransactions(rows,customers,{...defaults,view:'all'}))).toEqual({total:40000,paid:13000,remaining:27000}))
})
