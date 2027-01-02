import type {Service} from './models'

/** Pilihan awal opsional; harga kosong dibedakan dari Rp0 yang disengaja. */
export function createDefaultGoods():Service[]{
 return [
  ['ATK-PLP','Pulpen','pcs'],['ATK-PNS','Pensil','pcs'],
  ['ATK-PGH','Penghapus','pcs'],['ATK-PGG','Penggaris 30 cm','pcs'],
  ['ATK-SPD','Spidol permanen','pcs'],['ATK-MPL','Map plastik','buah'],
  ['ATK-MKR','Map kertas','buah'],['ATK-AMP','Amplop','pcs'],
 ].map(([code,name,unit])=>({id:'default-'+code!.toLowerCase(),code:code!,name:name!,unit:unit!,category:'ATK',kind:'unit',itemType:'goods',price:0,initialPriceFields:['price'],active:false,volumePricingEnabled:false,tiers:[]}))
}
export function missingDefaultGoods(services:Service[]):Service[]{
 const normalize=(value:string)=>value.trim().normalize('NFKC').toLocaleLowerCase('id-ID')
 return createDefaultGoods().filter(candidate=>!services.some(service=>service.id===candidate.id||normalize(service.code)===normalize(candidate.code)||normalize(service.name)===normalize(candidate.name)))
}
/** Registrasi katalog, tanpa menulis storage saat membaca atau menimpa barang lama. */
export function registerDefaultGoods<T extends {services:Service[];defaultGoodsVersion?:number}>(catalog:T):T&{defaultGoodsVersion:number}{
 if((catalog.defaultGoodsVersion??0)>=1)return {...catalog,defaultGoodsVersion:catalog.defaultGoodsVersion!}
 return {...catalog,services:[...catalog.services,...missingDefaultGoods(catalog.services)],defaultGoodsVersion:1}
}
