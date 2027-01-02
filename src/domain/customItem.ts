import type { ItemType, PaperSize, Service } from './models'
import type { InvoiceDraftItem } from './invoiceSession'
import { servicePaper } from './servicePaper'
import { fresh, itemCalculation } from './invoiceCalculation'

export interface CustomItemInput { itemType:ItemType; name:string; quantity:string; unit:string; price:string; saveToCatalog:boolean }
export const customItemUnits=['pcs','buah','lembar','pak','dus','set','buku','jasa'] as const

/** Penggantian yang disengaja tidak membawa harga manual/kertas dari barang sebelumnya. */
export function replaceCustomItemService(item:InvoiceDraftItem,service:Service,papers:PaperSize[]):InvoiceDraftItem {
  return {...fresh(service.id,service.itemType?'':servicePaper(service,papers)),id:item.id,quantity:item.quantity,itemName:item.itemName,discount:item.discount,discountType:item.discountType,...(service.itemType?{customService:structuredClone(service)}:{})}
}

/** Reuse satuan/customService existing; metadata tambahan tetap di payload JSON existing. */
export function createCustomItem(input:CustomItemInput,key:string,catalog:Service[]) {
  if(!['goods','service'].includes(input.itemType))throw Error('Pilih jenis Barang atau Jasa.')
  const name=input.name.trim(),unit=input.unit.trim()
  if(!name||name.length>160)throw Error('Isi nama barang atau jasa, maksimal 160 karakter.')
  if(!unit||unit.length>24)throw Error('Isi satuan, maksimal 24 karakter.')
  if(!/^\d+$/.test(input.quantity)||!Number.isSafeInteger(Number(input.quantity))||Number(input.quantity)<1)throw Error('Jumlah harus bilangan bulat minimal 1.')
  if(!/^\d+$/.test(input.price)||!Number.isSafeInteger(Number(input.price)))throw Error('Isi harga satuan dalam Rupiah bulat. Harga kosong berbeda dari Rp0.')
  if(input.saveToCatalog&&catalog.some(service=>service.name.trim().toLocaleLowerCase('id-ID')===name.toLocaleLowerCase('id-ID')))throw Error('Nama tersebut sudah ada di daftar layanan. Pilih layanan existing atau gunakan sekali saja.')
  const id=(input.saveToCatalog?'custom-':'once-')+key
  const code=(input.itemType==='goods'?'ATK-':'JASA-')+key.slice(0,8).toUpperCase()
  if(input.saveToCatalog&&catalog.some(service=>service.id===id||service.code.toUpperCase()===code))throw Error('Item ini sudah tersimpan. Pilih dari daftar layanan.')
  const service:Service={id,code,name,category:input.itemType==='goods'?'ATK':'Jasa tambahan',unit,kind:'unit',itemType:input.itemType,price:Number(input.price),active:true,volumePricingEnabled:false,tiers:[]}
  // Inline snapshot tetap dipakai meskipun master ikut disimpan, supaya perubahan master tidak mengubah item ini.
  const item={...fresh(id,''),id:'item-'+key,quantity:String(Number(input.quantity)),manualUnit:String(Number(input.price)),customService:structuredClone(service)}
  const calculation=itemCalculation(item,[...catalog,service])
  if(!calculation)throw Error('Jumlah atau total harga terlalu besar. Periksa kembali isian.')
  return {service,item,subtotal:calculation.total}
}
