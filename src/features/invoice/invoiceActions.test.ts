import {describe,it,expect} from 'vitest'
import {invoiceActions} from './invoiceActions'
import {MockTransactionRepository} from '../../repositories/mock/MockTransactionRepository'
import {total} from '../../domain/calculations'
import type {Transaction} from '../../domain/models'
const base=():Transaction=>{const t=new MockTransactionRepository().list().find(t=>!t.draft)!;return{...t,status:'Menunggu',deletedAt:undefined,payments:[]}}
describe('tindakan nota sesuai status V3',()=>{
 it('belum bayar: bayar, edit dan dokumen tersedia; cetak ada di menu',()=>{const rules=invoiceActions(base());expect(rules).toMatchObject({payable:true,edit:true,directPrint:false,menuPrint:true,document:true,cancel:true,trash:true})})
 it('DP: tetap dapat bayar/edit; pembatalan dan sampah ditolak',()=>{const t=base();t.payments.push({id:'dp',amount:1,method:'Tunai',date:t.date});expect(invoiceActions(t)).toMatchObject({payable:true,edit:true,cancel:false,trash:false})})
 it('lunas: cetak langsung dan tidak diduplikasi di menu; edit/bayar ditolak',()=>{const t=base();t.payments.push({id:'full',amount:total(t),method:'Tunai',date:t.date});expect(invoiceActions(t)).toMatchObject({payable:false,edit:false,directPrint:true,menuPrint:false,document:true})})
 it('draft bukan nota finansial; dapat dilanjutkan',()=>expect(invoiceActions({...base(),draft:true})).toMatchObject({payable:false,edit:true,directPrint:false,menuPrint:true}))
 it('batal hanya arsip/dokumen/duplikat dan sampah sesuai validasi',()=>expect(invoiceActions({...base(),status:'Dibatalkan'})).toMatchObject({payable:false,edit:false,cancel:false,duplicate:true,document:true}))
 it('sampah final hanya detail/pemulihan; tidak dapat purge',()=>expect(invoiceActions({...base(),deletedAt:base().date})).toMatchObject({payable:false,edit:false,document:false,duplicate:false,restore:true,purge:false}))
 it('purge hanya draft sampah tanpa riwayat pembayaran',()=>expect(invoiceActions({...base(),draft:true,deletedAt:base().date})).toMatchObject({purge:true,restore:true}))
})
