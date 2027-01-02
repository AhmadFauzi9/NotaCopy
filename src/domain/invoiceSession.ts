import type { Discount, Payment } from './models'

export function validInlineService(value:unknown, id:string) {
  if(value===undefined)return true
  if(!value||typeof value!=='object')return false
  const service=value as Record<string,unknown>
  if(service.itemType!==undefined&&!['goods','service'].includes(String(service.itemType)))return false
  return service.id===id&&service.kind==='unit'&&service.active===true&&['id','code','name','category','unit'].every(key=>typeof service[key]==='string')&&typeof service.price==='number'&&Number.isSafeInteger(service.price)&&service.price>=0&&Array.isArray(service.tiers)&&service.tiers.length===0&&service.volumePricingEnabled===false
}

export type InvoiceDraftItem = {
  itemName?: string
  customService?: import('./models').Service
  freePriceConfirmation?: string
  id: string; serviceId: string; paperSize: string; mode: 'pages' | 'sheets'
  quantity: string; doubleQuantity: string; pages: string; copies: string
  sidedness: 'single' | 'duplex'; manualSingle: string; manualDouble: string; manualUnit: string
  discountType: Discount['type']; discount: string
}

// Hanya ruang kerja yang belum dikomit, bukan nota atau pembayaran yang sah.
export interface InvoiceSession {
  smartInput?: unknown
  orderStatus?: import('./models').OrderStatus
  version: 1
  requestId: string
  editingId?: string
  items: InvoiceDraftItem[]
  customer: string
  customerId: string
  notes: string
  deadline: string
  paidAmount: string
  method: Payment['method']
  invoiceDiscountType: Discount['type']
  invoiceDiscount: string
  quickPaper: string
  checkout: boolean
  dirty: boolean
}

export function isInvoiceSession(value: unknown): value is InvoiceSession {
  if (!value || typeof value !== 'object') return false
  const s = value as Partial<InvoiceSession>
  const fields = ['customer', 'customerId', 'notes', 'deadline', 'paidAmount', 'invoiceDiscount', 'quickPaper'] as const
  return s.version === 1 && typeof s.requestId === 'string' && s.requestId.length > 0
    && (s.editingId === undefined || typeof s.editingId === 'string')
    && (s.orderStatus === undefined || ['Menunggu','Dalam proses','Selesai','Sudah diambil','Dibatalkan'].includes(s.orderStatus))
    && fields.every(key => typeof s[key] === 'string')
    && (s.method === 'Tunai' || s.method === 'Transfer')
    && (s.invoiceDiscountType === 'amount' || s.invoiceDiscountType === 'percent')
    && typeof s.checkout === 'boolean' && typeof s.dirty === 'boolean'
    && Array.isArray(s.items) && s.items.length <= 500 && s.items.every(item =>
      item && (item.itemName===undefined||typeof item.itemName==='string'&&item.itemName.length<=160) && ['id', 'serviceId', 'paperSize', 'quantity', 'doubleQuantity', 'pages', 'copies', 'manualSingle', 'manualDouble', 'manualUnit', 'discount'].every(key => typeof (item as Record<string, unknown>)[key] === 'string')
      && validInlineService(item.customService,item.serviceId) && (item.freePriceConfirmation===undefined||typeof item.freePriceConfirmation==='string')
      && ['pages', 'sheets'].includes(item.mode) && ['single', 'duplex'].includes(item.sidedness)
      && ['amount', 'percent'].includes(item.discountType))
}
