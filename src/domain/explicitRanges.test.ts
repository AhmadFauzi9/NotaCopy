import {describe,it,expect} from 'vitest'
import {calculateCopy,tierForQuantity,validateTiers} from './calculationEngine'
import type {Service} from './models'
const service:Service={id:'copy',code:'FC',name:'Fotokopi',category:'Fotokopi',unit:'lembar',kind:'copy',price:330,duplexPrice:380,active:true,volumePricingEnabled:true,tiers:[{minimumQuantity:1,maximumQuantity:99,price:330,duplexPrice:380},{minimumQuantity:100,maximumQuantity:499,price:300,duplexPrice:350},{minimumQuantity:500,maximumQuantity:null,price:275,duplexPrice:300}]}
describe('Rentang grosir eksplisit',()=>{
 it.each([[99,330],[100,300],[499,300],[500,275]])('batas %s', (quantity,price)=>expect(tierForQuantity(service,quantity)?.price).toBe(price))
 it('rentang tunggal 1-99 dan celah kembali tarif dasar',()=>{const single={...service,tiers:[{minimumQuantity:1,maximumQuantity:99,price:300,duplexPrice:350}]};expect(tierForQuantity(single,100)).toBeNull();expect(calculateCopy({kind:'copy',service:single,mode:'sheets',singleSidedSheets:100,doubleSidedSheets:0}).total).toBe(33000)})
 it('all-units total lembar fisik dan override kedua sisi tetap independen',()=>expect(calculateCopy({kind:'copy',service,mode:'sheets',singleSidedSheets:50,doubleSidedSheets:50,manualSingleSidedPrice:777})).toMatchObject({total:56350,snapshot:{tierMinimumQuantity:100,tierMaximumQuantity:499,unitPrice:777,duplexUnitPrice:350}}))
 it('legacy tidak berubah dan tidak dimutasi',()=>{const legacy={...service,tiers:service.tiers.map(t=>({minimumQuantity:t.minimumQuantity,price:t.price,duplexPrice:t.duplexPrice}))},before=structuredClone(legacy);expect(tierForQuantity(legacy,500)?.price).toBe(275);expect(legacy).toEqual(before)})
 it('menolak overlap, rentang terbalik, pecahan, campuran dan tanpa batas di tengah',()=>{
  for(const tiers of [[{minimumQuantity:1,maximumQuantity:100,price:300},{minimumQuantity:100,maximumQuantity:null,price:250}],[{minimumQuantity:1,maximumQuantity:0,price:300}],[{minimumQuantity:1,maximumQuantity:9.5,price:300}],[{minimumQuantity:1,maximumQuantity:null,price:300},{minimumQuantity:100,maximumQuantity:null,price:250}],[{minimumQuantity:1,price:300},{minimumQuantity:100,maximumQuantity:null,price:250}]])expect(validateTiers(tiers,false).length).toBeGreaterThan(0)
 })
})
