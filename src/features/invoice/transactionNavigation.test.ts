import {describe,it,expect} from 'vitest'
import {transactionNavigation} from './transactionNavigation'
describe('navigasi transaksi lima tab',()=>{
 it('default Semua dan Piutang baru berbasis pelanggan',()=>{expect(transactionNavigation(new URLSearchParams())).toEqual({tab:'all',grouping:'customer'});expect(transactionNavigation(new URLSearchParams('tab=piutang'))).toEqual({tab:'piutang',grouping:'customer'})})
 it.each(['tab=Belum+Lunas','filter=unpaid','status=belum-lunas','tab=piutang&group=nota'])('tautan lama %s masuk Piutang pelanggan',query=>expect(transactionNavigation(new URLSearchParams(query))).toEqual({tab:'piutang',grouping:'customer'}))
 it('state shortcut lama tetap masuk pelanggan',()=>expect(transactionNavigation(new URLSearchParams(),{filter:'unpaid'})).toEqual({tab:'piutang',grouping:'customer'}))
 it('tab lain tetap tersedia',()=>{for(const tab of ['paid','draft','trash'])expect(transactionNavigation(new URLSearchParams({tab})).tab).toBe(tab)})
})
