import { describe, expect, it } from 'vitest'
import { services, paperSizes } from '../../../repositories/mock/data'
import { fresh, itemCalculation } from '../../../domain/invoiceCalculation'
import { parseSmartInput } from './parser'
import { proposalToItem } from './adapter'
import type { SmartCatalog } from './types'

const catalog = (): SmartCatalog => ({ services:structuredClone(services),paperSizes:structuredClone(paperSizes) })
const parsedItem = (text: string, data: SmartCatalog, overrides = {}) => {
  const parsed = parseSmartInput(text,data)
  if(parsed.type !== 'items') throw Error(JSON.stringify(parsed))
  return proposalToItem({...parsed.items[0]!,...overrides},data)
}
describe('Sumber katalog dan kalkulasi bersama Smart/manual',()=>{
  it.each([5,99,100,101,499,500])('hasil lembar manual sama dengan chat pada %i lembar',quantity=>{
    const data=catalog(), service=data.services.find(s=>s.kind==='copy')!
    const manual={...fresh(service.id,'A4'),mode:'sheets' as const,quantity:String(quantity),doubleQuantity:'0'}
    const smart=parsedItem(`Fotokopi A4 satu sisi ${quantity} lembar`,data)
    expect(itemCalculation(smart,data.services)).toEqual(itemCalculation(manual,data.services))
  })
  it.each(['A4','F4','A3'])('halaman ganjil per rangkap dan ukuran %s sama pada kedua metode',paper=>{
    const data=catalog(), service=data.services.find(s=>s.kind==='copy')!
    const manual={...fresh(service.id,paper),mode:'pages' as const,pages:'7',copies:'3',sidedness:'duplex' as const}
    const smart=parsedItem(`Fotokopi ${paper} 7 halaman 3 rangkap dua sisi`,data)
    const result=itemCalculation(smart,data.services)!
    expect(result).toEqual(itemCalculation(manual,data.services))
    expect([result.singleSidedSheets,result.doubleSidedSheets]).toEqual([3,9])
  })
  it.each([{manualSingle:'777',manualDouble:''},{manualSingle:'',manualDouble:'888'},{manualSingle:'777',manualDouble:'888'}])('override independen menggunakan engine yang sama: %o',overrides=>{
    const data=catalog(),service=data.services.find(s=>s.kind==='copy')!
    const manual={...fresh(service.id,'A4'),mode:'sheets' as const,quantity:'1',doubleQuantity:'100',...overrides}
    const smart=parsedItem('Fotokopi A4 satu sisi 1 lembar dan dua sisi 100 lembar',data,overrides)
    expect(itemCalculation(smart,data.services)).toEqual(itemCalculation(manual,data.services))
    expect(itemCalculation(smart,data.services)?.tierMinimumQuantity).toBe(101)
  })
  it('perubahan master memengaruhi kedua input baru, tanpa mengubah snapshot lama',()=>{
    const data=catalog(),service=data.services.find(s=>s.kind==='copy')!
    const manual={...fresh(service.id,'A4'),mode:'sheets' as const,quantity:'3',doubleQuantity:'2'}
    const old=itemCalculation(manual,data.services)!.snapshot
    const frozen=structuredClone(old)
    service.volumePricingEnabled=false
    service.paperPricing={...service.paperPricing,A4:{price:777,duplexPrice:888,tiers:[]}}
    const smart=parsedItem('Fotokopi A4 satu sisi 3 lembar dan dua sisi 2 lembar',data)
    const result=itemCalculation(smart,data.services)!
    expect(result).toEqual(itemCalculation(manual,data.services))
    expect(result.total).toBe(4107)
    expect([result.unitPrice,result.duplexUnitPrice]).toEqual([777,888])
    expect(old).toEqual(frozen)
  })
  it('layanan dan ukuran nonaktif tidak dapat ditambahkan melalui Smart Input',()=>{
    const data=catalog()
    const p=parsedItem('Fotokopi A4 satu sisi 5 lembar',data)
    data.services.find(s=>s.id===p.serviceId)!.active=false
    expect(()=>parsedItem('Fotokopi A4 satu sisi 5 lembar',data)).toThrow()
    const active=catalog();active.paperSizes.find(p=>p.name==='A4')!.active=false
    expect(()=>parsedItem('Fotokopi A4 satu sisi 5 lembar',active)).toThrow()
  })
})
