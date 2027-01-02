import { calculateCopy, calculatePrint, calculateUnit, parseIntegerInput, parseQuantityInput, type CalculationInput } from './calculationEngine'
import type { Discount, Service } from './models'
import type { InvoiceDraftItem as DraftItem } from './invoiceSession'
export const fresh = (serviceId = 'copy', paperSize = 'A4'): DraftItem => ({
  id: crypto.randomUUID(), serviceId, paperSize, mode: 'sheets',
  quantity: '1', doubleQuantity: '0', pages: '0', copies: '1', sidedness: 'single', manualSingle: '', manualDouble: '', manualUnit: '',
  discountType: 'amount', discount: '0',
})

export function serviceForPaper(service: Service, paperSize: string): Service {
  const rate = service.paperPricing?.[paperSize]
  if (!rate) return service
  return { ...service, price: rate.price, duplexPrice: rate.duplexPrice, tiers: rate.tiers ?? [] }
}

export function itemCalculation(item: DraftItem, catalog: Service[]) {
  const baseService = itemService(item, catalog)
  if (!baseService) return null
  if(baseService.itemType&&(baseService.kind!=='unit'||!baseService.name.trim()||baseService.name.length>160||!baseService.unit.trim()||baseService.unit.length>24))return null
  const service = serviceForPaper(baseService, item.paperSize)
  const common = {
    service,
    discount: { type: item.discountType, value: parseQuantityInput(item.discount) } as Discount,
  }
  const manualSingle = item.manualSingle === '' ? undefined : parseIntegerInput(item.manualSingle)
  const manualDouble = item.manualDouble === '' ? undefined : parseIntegerInput(item.manualDouble)
  const input: CalculationInput = baseService.kind === 'copy'
    ? item.mode === 'pages'
      ? { ...common, kind: 'copy', mode: 'pages', pages: parseQuantityInput(item.pages), copies: parseQuantityInput(item.copies), sidedness: item.sidedness, ...(manualSingle === undefined ? {} : { manualSingleSidedPrice: manualSingle }), ...(manualDouble === undefined ? {} : { manualDoubleSidedPrice: manualDouble }) }
      : { ...common, kind: 'copy', mode: 'sheets', singleSidedSheets: parseQuantityInput(item.quantity), doubleSidedSheets: parseQuantityInput(item.doubleQuantity), ...(manualSingle === undefined ? {} : { manualSingleSidedPrice: manualSingle }), ...(manualDouble === undefined ? {} : { manualDoubleSidedPrice: manualDouble }) }
    : baseService.kind === 'print' && item.mode === 'sheets'
      ? { ...common, service: { ...service, kind: 'copy' }, kind: 'copy', mode: 'sheets', singleSidedSheets: parseQuantityInput(item.quantity), doubleSidedSheets: parseQuantityInput(item.doubleQuantity), ...(manualSingle === undefined ? {} : { manualSingleSidedPrice: manualSingle }), ...(manualDouble === undefined ? {} : { manualDoubleSidedPrice: manualDouble }) }
    : baseService.kind === 'print'
      ? { ...common, kind: 'print', pages: parseQuantityInput(item.pages), copies: parseQuantityInput(item.copies), sidedness: item.sidedness, ...(manualSingle === undefined ? {} : { manualSingleSidedPrice: manualSingle }), ...(manualDouble === undefined ? {} : { manualDoubleSidedPrice: manualDouble }) }
      : { ...common, kind: 'unit', quantity: parseQuantityInput(item.quantity), ...(item.manualUnit === '' ? {} : { manualUnitPrice: parseIntegerInput(item.manualUnit) }) }
  try {
    const result=input.kind === 'copy' ? calculateCopy(input) : input.kind === 'print' ? calculatePrint(input) : calculateUnit(input)
    if(baseService.itemType)result.snapshot.itemType=baseService.itemType
    if(item.freePriceConfirmation)result.snapshot.freePriceConfirmation=item.freePriceConfirmation
    return result
  } catch {
    return null
  }
}

export function itemService(item: DraftItem, catalog: Service[]) {
  return item.customService?.id === item.serviceId ? item.customService : catalog.find(service => service.id === item.serviceId)
}

