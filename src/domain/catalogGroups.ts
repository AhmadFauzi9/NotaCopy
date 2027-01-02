import type {Service} from './models'

export type CatalogGroup = 'services' | 'items'
/** Metadata eksplisit: jilid/laminasi lama tetap layanan, bukan ditebak dari namanya. */
export const catalogGroupOf = (service:Service|undefined):CatalogGroup => service?.itemType ? 'items' : 'services'
export const catalogGroups = [
  {id:'services',label:'Layanan'},
  {id:'items',label:'Barang ATK / Jasa'},
] as const
