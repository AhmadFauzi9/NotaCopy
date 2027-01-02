import type {Service} from './models'
/** Flag lama dipertahankan untuk kompatibilitas; layanan berharga tidak perlu aktivasi manual. */
export function availableCatalogServices(services:Service[]):Service[]{
 return services.map(service=>{
  const missing=service.initialPriceFields?.some(field=>field==='price'||service.kind!=='unit')
  return !service.active&&!missing?{...service,active:true}:service
 })
}
