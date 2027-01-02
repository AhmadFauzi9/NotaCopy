import { fixedServicePaper } from '../../../domain/servicePaper'
import { fresh, itemCalculation } from '../../../domain/invoiceCalculation'
import type { InvoiceDraftItem } from '../../../domain/invoiceSession'
import type { ItemProposal, SmartCatalog } from './types'
import type { Service } from '../../../domain/models'
import {extractItemName} from './parser'
import {normalizeInput} from './normalizer'
import {itemQuantityIssue} from './itemSyntax'

export const serviceNeedsPaper = (service: Service) => !service.itemType&&(service.kind !== 'unit' || !!service.paperPricing || /\b(?:a[345]|f4|legal|letter)\b/i.test(service.name))

export function proposalToItem(p: ItemProposal, catalog: SmartCatalog): InvoiceDraftItem {
  if(p.itemName!==undefined&&(typeof p.itemName!=='string'||p.itemName.length>160))throw new Error('Nama item maksimal 160 karakter.')
  const service = p.customService?.id === p.serviceId ? p.customService : catalog.services.find(s => s.id === p.serviceId && s.active)
  if (!service) throw new Error('Pilih layanan aktif.')
  const sourceIssue=itemQuantityIssue(normalizeInput(extractItemName(p.source).input).text,catalog,service)
  if(sourceIssue)throw new Error(sourceIssue)
  const fixed=!p.customService&&fixedServicePaper(service)
  if(fixed&&p.paperSize&&p.paperSize!==fixed)throw new Error(`${service.name} memakai ukuran ${fixed}. Pilih layanan lain untuk ukuran ${p.paperSize}.`)
  if(fixed&&!p.paperSize)p={...p,paperSize:fixed}
  if (p.issue) throw new Error(p.issue)
  if (p.unconfirmedCopies) throw new Error('Konfirmasi jumlah rangkap terlebih dahulu.')
  for (const field of ['quantity','single','double','pages','copies','manualSingle','manualDouble','manualUnit'] as const) {
    if (p[field] !== '' && !Number.isSafeInteger(Number(p[field]))) throw new Error('Angka harus bilangan bulat dalam batas aman.')
  }
  const needsPaper = serviceNeedsPaper(service)
  if (needsPaper && !catalog.paperSizes.some(size => size.active && size.name === p.paperSize)) throw new Error('Pilih ukuran kertas.')
  if (service.kind !== 'unit' && !p.side) throw new Error('Pilih sisi cetak.')
  if (p.mode === 'pages' && p.side === 'mixed' && service.kind !== 'unit') throw new Error('Gabungan sisi menggunakan jumlah lembar manual.')
  const singleQty = p.side === 'single' ? (p.single || p.quantity) : p.single
  const doubleQty = p.side === 'duplex' ? (p.double || p.quantity) : p.double
  const item = { ...fresh(service.id, p.paperSize), mode: p.mode, quantity: service.kind === 'unit' ? p.quantity : singleQty, doubleQuantity: doubleQty, pages: p.pages, copies: p.copies, sidedness: p.side === 'duplex' ? 'duplex' as const : 'single' as const, manualSingle: p.manualSingle, manualDouble: p.manualDouble, manualUnit: p.manualUnit }
  if (service.kind !== 'unit' && item.mode === 'sheets') {
    if (p.side === 'single') item.doubleQuantity = '0'
    if (p.side === 'duplex') item.quantity = '0'
  }
  const enhanced = { ...item, ...(p.itemName?.trim()?{itemName:p.itemName.trim()}:{}), ...(p.customService ? {customService:p.customService} : {}), ...(p.freePriceConfirmation ? {freePriceConfirmation:p.freePriceConfirmation} : {}) }
  if(service.itemType){enhanced.paperSize='';enhanced.customService=structuredClone(service)}
  const result = itemCalculation(enhanced, catalog.services)
  if (!result) throw new Error('Periksa jumlah, rangkap, atau tarif. Gunakan bilangan bulat yang valid.')
  return enhanced
}
export function proposalForItem(item: InvoiceDraftItem,forEditing=false): ItemProposal {
  return { itemName:item.itemName, itemNameSkipped:!item.itemName?.trim(), source: '', candidates: [item.serviceId], serviceId: item.serviceId, paperSize: item.paperSize, mode: item.mode, single: item.quantity, double: item.doubleQuantity, quantity: item.quantity, pages: item.pages, copies: item.copies, side: item.mode === 'pages' ? item.sidedness : Number(item.quantity) > 0 && Number(item.doubleQuantity) > 0 ? 'mixed' : Number(item.doubleQuantity) > 0 ? 'duplex' : 'single', manualSingle: item.manualSingle, manualDouble: item.manualDouble, manualUnit: item.manualUnit,customService:item.customService,freePriceConfirmation:item.freePriceConfirmation,...(forEditing&&item.customService?{customChoice:'once' as const}:{}) }
}
