import { itemCalculation, fresh, itemService, serviceForPaper } from './invoiceCalculation'
import { tierForQuantity } from './calculationEngine'
import type { InvoiceDraftItem } from './invoiceSession'
import type { PaperSize, Service } from './models'

export function zeroPriceKey(item: InvoiceDraftItem, services: Service[]): string | null {
  const result=itemCalculation(item,services),service=itemService(item,services)
  if(!result||!service)return null
  const sides=service.kind==='unit' ? [result.unitPrice===0?'unit':''] : [result.singleSidedSheets>0&&result.unitPrice===0?'single':'',result.doubleSidedSheets>0&&(result.duplexUnitPrice??0)===0?'double':'']
  return sides.some(Boolean)?JSON.stringify([item.serviceId,item.paperSize,...sides]):null
}
export function needsFreeConfirmation(item: InvoiceDraftItem, services: Service[]) {
  const key=zeroPriceKey(item,services)
  return !!key&&item.freePriceConfirmation!==key
}
export function needsDuplexRate(item:InvoiceDraftItem,services:Service[]) {
  const result=itemCalculation(item,services),base=itemService(item,services)
  if(!result||!base||base.kind==='unit'||result.doubleSidedSheets===0||item.manualDouble!=='')return false
  const service=serviceForPaper(base,item.paperSize),tier=tierForQuantity(service,result.quantity)
  return tier?.duplexPrice===undefined&&service.duplexPrice===undefined
}
export function confirmFreeItem(item: InvoiceDraftItem, services: Service[]): InvoiceDraftItem {
  return {...item,freePriceConfirmation:zeroPriceKey(item,services)??undefined}
}
export function hasReadyService(services: Service[], papers: PaperSize[]) {
  return services.filter(s=>s.active).some(service=>(service.kind==='unit'?['']:papers.filter(p=>p.active).map(p=>p.name)).some(paper=>{
    const quantities=[1,...(service.paperPricing?.[paper]?.tiers??service.tiers).map(t=>t.minimumQuantity)]
    return quantities.some(quantity=>{
      const item={...fresh(service.id,paper),mode:'sheets' as const,quantity:String(quantity)}
      const result=itemCalculation(item,services)
      return !!result&&(result.unitPrice>0||(result.duplexUnitPrice??0)>0)
    })
  }))
}
