import {describe,it,expect} from 'vitest'
import {actionIntent} from './action-intent'
describe('peran tindakan bersama',()=>{
 it.each([['Batal','neutral'],['Batalkan nota','destructive'],['Buang ke Sampah','destructive'],['Kembali ke item','neutral'],['Simpan PDF','document'],['Bagikan PDF','share'],['Riwayat pembayaran','history'],['Simpan pembayaran','payment'],['Lunasi nota NC-1','payment'],['Simpan perubahan','save'],['Cetak ulang','document'],['Edit nota','edit'],['Lihat tagihan','information']])('%s memakai %s',(label,intent)=>expect(actionIntent(label)).toBe(intent))
})
