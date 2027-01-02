import type {Service} from '../../domain/models'
import {validateTiers} from '../../domain/calculationEngine'

export const sameServices = (a:Service[], b:Service[]) => JSON.stringify(a) === JSON.stringify(b)
/** Saat grosir dimatikan, buang template belum lengkap; tarif grosir tersimpan tetap dijaga. */
export function discardIncompleteWholesaleDraft(service:Service,stored?:Service):Service {
 const valid=(tiers:Service['tiers'])=>!validateTiers(tiers,service.kind!=='unit').length
 const restore=(tiers:Service['tiers'],previous:Service['tiers']=[])=>valid(tiers)?tiers:valid(previous)?previous:[]
 return {...service,tiers:restore(service.tiers,stored?.tiers),...(service.paperPricing?{paperPricing:Object.fromEntries(Object.entries(service.paperPricing).map(([paper,rate])=>[paper,{...rate,tiers:restore(rate.tiers??[],stored?.paperPricing?.[paper]?.tiers)}]))}:{})}
}
/** Nilai dua sisi yang masih kosong tidak berlaku ketika draft diganti menjadi Satuan. */
export function unitServiceDraft(service:Service):Service {
 if(service.kind!=='unit')return service
 const clean=<T extends {duplexPrice?:number}>(rate:T):T=>{
  if(rate.duplexPrice===undefined||Number.isSafeInteger(rate.duplexPrice)&&rate.duplexPrice>=0)return {...rate}
  const next={...rate};delete next.duplexPrice;return next
 }
 return {...clean(service),tiers:service.tiers.map(clean),...(service.paperPricing?{paperPricing:Object.fromEntries(Object.entries(service.paperPricing).map(([paper,rate])=>[paper,{...clean(rate),...(rate.tiers?{tiers:rate.tiers.map(clean)}:{})}]))}:{})}
}
export function serviceDraftIssue(services:Service[], stored:Service[]):{serviceId:string;message:string;paper?:string}|null {
 for(const service of services){
  if(sameServices([service],stored.filter(s=>s.id===service.id)))continue
  const issue=(message:string,paper?:string)=>({serviceId:service.id,message:`${service.name||'Layanan'}: ${message}`,paper})
  if(!service.name.trim())return issue('Nama layanan wajib diisi.')
  if(service.itemType){
   if(service.kind!=='unit'||!['goods','service'].includes(service.itemType))return issue('Barang/jasa harus menggunakan perhitungan satuan.')
   if(service.name.trim().length>160||!service.unit.trim()||service.unit.trim().length>24)return issue('Isi nama maksimal 160 karakter dan satuan maksimal 24 karakter.')
   if(service.initialPriceFields?.includes('price'))return issue('Isi harga barang/jasa terlebih dahulu. Rp0 boleh diisi secara sengaja.')
  }
  for(const [paper,rate] of [['',service],...Object.entries(service.paperPricing??{})] as [string,{price:number;duplexPrice?:number;tiers?:Service['tiers']}][]){
   if(!Number.isSafeInteger(rate.price)||rate.price<0)return issue('Isi tarif dengan angka bulat, minimal Rp0.',paper||undefined)
   if(rate.duplexPrice!==undefined&&(!Number.isSafeInteger(rate.duplexPrice)||rate.duplexPrice<0))return issue('Isi tarif dua sisi dengan angka bulat, minimal Rp0.',paper||undefined)
   const tiers=rate.tiers??[]
   const invalid=validateTiers(tiers,true)[0]
   if(invalid)return issue(invalid.message,paper||undefined)
  }
  if(service.volumePricingEnabled&&!service.tiers.length&&!Object.values(service.paperPricing??{}).some(rate=>rate.tiers?.length))return issue('Isi rentang harga grosir sebelum menyimpan.')
 }
 return null
}
