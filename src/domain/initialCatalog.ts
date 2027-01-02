import type {Service,PaperSize} from './models'
import {completePaperSizes} from './paperSizes'
import {createDefaultGoods} from './defaultGoods'

/** Katalog usaha baru saja. Tidak mengambil tarif atau transaksi mode demo. */
export function createInitialCatalog():{services:Service[];paperSizes:PaperSize[];defaultGoodsVersion:number} {
 const paperService=(code:string,name:string,kind:Service['kind'],paper:string):Service=>({id:'default-'+code.toLowerCase(),code,name,category:kind==='copy'?'Fotokopi':name.includes('warna')?'Print warna':'Print hitam putih',unit:'lembar',kind,price:0,duplexPrice:0,volumePricingEnabled:false,tiers:[],active:true,initialPriceFields:['price','duplexPrice'],paperPricing:{[paper]:{price:0,duplexPrice:0,tiers:[]}}})
 const unitService=(code:string,name:string,unit:string):Service=>({id:'default-'+code.toLowerCase(),code,name,category:'Jilid / Satuan',unit,kind:'unit',price:0,volumePricingEnabled:false,tiers:[],active:true,initialPriceFields:['price']})
 return {services:[
  ...(['A4','F4'] as const).map(p=>paperService('FC-'+p,'Fotocopy '+p,'copy',p)),
  ...(['A4','F4'] as const).map(p=>paperService('PR-BW-'+p,'Print hitam putih '+p,'print',p)),
  ...(['A4','F4'] as const).map(p=>paperService('PR-C-'+p,'Print warna '+p,'print',p)),
  unitService('JLD-SP','Jilid spiral','buku'),unitService('LM-A4','Laminasi A4','lembar'),unitService('SC-DOC','Scan dokumen','halaman'),
  ...createDefaultGoods(),
 ],paperSizes:completePaperSizes([]),defaultGoodsVersion:1}
}
export const initialPriceMissing=(service:Service,field:'price'|'duplexPrice')=>!!service.initialPriceFields?.includes(field)
export const unpricedActiveServices=(services:Service[])=>services.filter(s=>s.active&&s.initialPriceFields?.some(f=>f==='price'||s.kind!=='unit'))
/** Hanya input valid yang disengaja menghapus penanda kosong; Rp0 tetap sah. */
export function completeInitialPrice(service:Service,field:'price'|'duplexPrice',paper?:string):Partial<Service>{
 const initialPaper=Object.keys(service.paperPricing??{})[0]
 if(service.kind!=='unit'&&initialPaper&&paper&&initialPaper!==paper)return {}
 return service.initialPriceFields?{initialPriceFields:service.initialPriceFields.filter(f=>f!==field)}:{}
}
export function completeInitialTierPrices(service:Service,tiers:Service['tiers'],paper:string):Partial<Service>{
 let next=service
 for(const field of ['price','duplexPrice'] as const){const value=tiers[0]?.[field];if(Number.isSafeInteger(value)&&value!>=0)next={...next,...completeInitialPrice(next,field,paper)}}
 return service.initialPriceFields?{initialPriceFields:next.initialPriceFields}:{}
}
