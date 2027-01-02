export type OrderStatus = 'Menunggu' | 'Dalam proses' | 'Selesai' | 'Sudah diambil' | 'Dibatalkan'
export interface LineItem { discountInput?:Discount; id?: string; itemName?: string; name: string; quantity: number; price: number; paperSize?: string; calculation?: PriceSnapshot; discount?: number }
export interface Payment { cancelledAt?: string; cancellationReason?: string; cancellationNote?: string; id: string; amount: number; date: string; method: 'Tunai' | 'Transfer'; cancelled?: boolean }
export interface TransactionHistoryEvent { id: string; date: string; type: 'dibuat' | 'diubah' | 'disalin' | 'dipin' | 'dibatalkan' | 'draft-dihapus' | 'dihapus' | 'dipulihkan' | 'status-pesanan' | 'pembayaran' | 'pembayaran-dibatalkan'; description: string; before?: string; after?: string }
export interface Customer { id: string; name: string; kind: 'Pelanggan' | 'Sekolah' | 'Kantor' | 'Instansi'; phone?: string; active: boolean }
export interface Transaction { cancellationReason?: string; cancelledAt?: string; draftNumber?:string; discountInput?:Discount; editorContext?: {version:1;items:import('./invoiceSession').InvoiceDraftItem[];smartInput?:unknown}; deletedAt?: string; deletionReason?: string; id: string; customerId?: string; customer?: string; notes?: string; deadline?: string; completedAt?: string; collectedAt?: string; date: string; items: LineItem[]; discount: number; status: OrderStatus; payments: Payment[]; draft?: boolean; pinned?: boolean; history?: TransactionHistoryEvent[] }
export type ServiceKind = 'copy' | 'print' | 'unit'
export type ItemType = 'goods' | 'service'
export interface PriceTier { minimumQuantity: number; maximumQuantity?: number | null; price: number; duplexPrice?: number }
export interface Service { itemType?:ItemType; initialPriceFields?:('price'|'duplexPrice')[]; id: string; code: string; name: string; category: string; unit: string; kind: ServiceKind; price: number; duplexPrice?: number; volumePricingEnabled: boolean; tiers: PriceTier[]; paperPricing?: Record<string, { price: number; duplexPrice?: number; tiers?: PriceTier[] }>; active: boolean; favorite?: boolean }
export interface PaperSize { id: string; name: string; active: boolean; favorite: boolean; default: boolean }
export interface PriceSnapshot {
  itemType?: ItemType
  tierMaximumQuantity?: number | null
  freePriceConfirmation?: string
  serviceId: string
  serviceName: string
  unit: string
  quantity: number
  singleSidedSheets: number
  doubleSidedSheets: number
  tierMinimumQuantity: number | null
  automaticUnitPrice: number
  automaticDuplexUnitPrice?: number
  unitPrice: number
  duplexUnitPrice?: number
  singleSidedOverride?: number
  doubleSidedOverride?: number
  pricingSource: 'base' | 'tier' | 'manual'
  subtotal: number
  discountAmount: number
}
export type Discount = { type: 'amount'; value: number } | { type: 'percent'; value: number }

export interface BusinessProfile { category?: string; name: string; address: string; whatsapp: string; logoDataUrl?: string }
export interface AppPreferences { invoiceResetMethod?: import('./invoiceNumbering').InvoiceResetMethod; paperDimensionUnit?: 'mm' | 'cm'; invoicePrefix: string; appearance: 'Terang' | 'Gelap'; printerName?: string; printerPreference: 'Printer Windows' | 'Dialog cetak Windows' | 'Dialog cetak browser' | 'Printer native belum tersedia' }
export interface ReceiptTemplateSettings { paperFormat: string; customWidthMm?: number; customHeightMm?: number; margins: { top: number; right: number; bottom: number; left: number }; header: string; footer: string; showCustomer: boolean; showNote: boolean }
export interface AppSettings { businessProfile: BusinessProfile; preferences: AppPreferences; receiptTemplate: ReceiptTemplateSettings }
