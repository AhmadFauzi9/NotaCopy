import type {Service} from '../../domain/models'
import {validateTiers} from '../../domain/calculationEngine'

export const sameServices = (a:Service[], b:Service[]) => JSON.stringify(a) === JSON.stringify(b)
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
