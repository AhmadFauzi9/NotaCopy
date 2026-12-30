import { describe,expect,it } from 'vitest'
import { calculateCopy } from './calculationEngine'
import { services } from '../repositories/mock/data'
describe('Tarif layanan menurut ukuran kertas',()=>{
 const source=services.find(service=>service.id==='copy')!
 it('menggunakan tier dan tarif dua sisi terpisah pada ukuran yang dipilih',()=>{const a3=source.paperPricing!.A3!;const result=calculateCopy({kind:'copy',service:{...source,price:a3.price,duplexPrice:a3.duplexPrice,tiers:a3.tiers??[]},mode:'sheets',singleSidedSheets:1,doubleSidedSheets:100});expect(result.quantity).toBe(101);expect(result.tierMinimumQuantity).toBe(101);expect(result.unitPrice).toBe(500);expect(result.duplexUnitPrice).toBe(720);expect(result.grossSubtotal).toBe(72500)})
 it('snapshot transaksi mandiri tidak berubah saat service master berubah',()=>{const original=calculateCopy({kind:'copy',service:source,mode:'sheets',singleSidedSheets:2,doubleSidedSheets:0}).snapshot;const changed={...source,price:999};calculateCopy({kind:'copy',service:changed,mode:'sheets',singleSidedSheets:2,doubleSidedSheets:0});expect(original.unitPrice).toBe(300);expect(original.subtotal).toBe(600)})
})

