import type { PaperSize, Service } from '../../domain/models'
import {defaultServiceCode,uniqueServiceCode} from '../../domain/serviceCode'

/** Tarif dasar dan rentang pertama berbagi nilai; rentang berikutnya tetap mandiri. */
export function syncFirstTierRate(tiers:Service['tiers'],field:'price'|'duplexPrice',value:number):Service['tiers'] {
  return tiers.map((tier,index)=>index===0?{...tier,[field]:value}:{...tier})
}

export function baseRateFromFirstTier(rate:{price:number;duplexPrice?:number},tiers:Service['tiers'],duplex:boolean) {
  const first=tiers[0]
  return {price:first?.price??rate.price,duplexPrice:duplex?(first?.duplexPrice??rate.duplexPrice):rate.duplexPrice,tiers}
}

/** Template editor saja: bukan tarif tersimpan, harga kosong wajib dilengkapi. */
export function initialWholesaleRanges(duplex: boolean, price?:number, duplexPrice?:number): Service['tiers'] {
  return [[1,100],[101,null]].map(([minimumQuantity,maximumQuantity],index)=>({
    minimumQuantity:minimumQuantity!,maximumQuantity,price:index===0&&Number.isSafeInteger(price)&&price!>0?price!:Number.NaN,...(duplex?{duplexPrice:index===0&&Number.isSafeInteger(duplexPrice)&&duplexPrice!>0?duplexPrice!:Number.NaN}:{})
  }))
}

/** Hanya draft editor: batas akhir mengisi awal rentang berikutnya. Tarif tidak disentuh. */
export function changeWholesaleRange(tiers:Service['tiers'],index:number,patch:Partial<Service['tiers'][number]>):Service['tiers'] {
  const next=tiers.map(t=>({...t}))
  if(!next[index])return next
  next[index]={...next[index]!,...patch}
  if('maximumQuantity' in patch && Number.isSafeInteger(patch.maximumQuantity) && patch.maximumQuantity!>=next[index]!.minimumQuantity && next[index+1])next[index+1]!.minimumQuantity=patch.maximumQuantity!+1
  return next
}

/** Pilihan editor milik layanan terkait, bukan ukuran global milik editor lain. */
export function serviceEditorPaper(service: Service | undefined, papers: PaperSize[], remembered?: string) {
  if(service?.itemType)return ''
  if (remembered && papers.some(p => p.name === remembered)) return remembered
  const configured = papers.filter(p => service?.paperPricing?.[p.name] !== undefined)
  if (configured.length) return configured.find(p => p.default)?.name ?? configured[0]!.name
  return papers.find(p => p.active && p.default)?.name ?? papers.find(p => p.active)?.name ?? papers[0]?.name ?? ''
}

export function newEditorService(services: Service[], itemType?:Service['itemType']): Service {
  if(itemType)return {id:`custom-${crypto.randomUUID()}`,code:uniqueServiceCode(itemType==='goods'?'ATK':'JASA',services),name:itemType==='goods'?'Barang baru':'Jasa baru',category:itemType==='goods'?'ATK':'Jasa tambahan',unit:itemType==='goods'?'pcs':'jasa',kind:'unit',itemType,price:0,initialPriceFields:['price'],volumePricingEnabled:false,tiers:[],active:true}
  const code=uniqueServiceCode(defaultServiceCode({kind:'copy',name:'Layanan baru'}),services)
  return { id: `custom-${crypto.randomUUID()}`, code, name: 'Layanan baru', category: 'Fotokopi', unit: 'lembar', kind: 'copy', price: 0, duplexPrice: 0, volumePricingEnabled: false, tiers: [], active: true }
}
