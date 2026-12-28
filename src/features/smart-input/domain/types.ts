import type { Service, PaperSize } from '../../../domain/models'
import type { InvoiceDraftItem } from '../../../domain/invoiceSession'

export interface SmartCatalog { services: Service[]; paperSizes: PaperSize[] }
export interface ItemProposal {
  itemName?: string
  /** Pilihan percakapan saja; tidak mengubah item atau perhitungan. */
  itemNameSkipped?: boolean
  customService?: Service
  freePriceConfirmation?: string
  customChoice?: 'once' | 'master'
  source: string
  candidates: string[]
  serviceId: string
  paperSize: string
  mode: 'pages' | 'sheets'
  single: string
  double: string
  pages: string
  copies: string
  side: '' | 'single' | 'duplex' | 'mixed'
  manualSingle: string
  manualDouble: string
  manualUnit: string
  quantity: string
  /** Jumlah lembar terdahulu yang belum disetujui sebagai rangkap. Metadata sesi saja. */
  unconfirmedCopies?: string
  issue?: string
}
export type SmartIntent =
  | { type: 'items'; items: ItemProposal[] }
  | { type: 'customer' | 'notes'; value: string }
  | { type: 'discount'; value: string; kind: 'amount' | 'percent' }
  | { type: 'payment'; value: string; method?: 'Tunai' | 'Transfer' }
  | { type: 'delete'; index: number }
  | { type: 'correct'; index: number; patch: Partial<ItemProposal> }
  | { type: 'undo' | 'checkout' | 'draft' | 'cancel' }
  | { type: 'clarify'; message: string }

export interface SmartWorkspace {
  items: InvoiceDraftItem[]
  customer: string
  customerId: string
  notes: string
  paidAmount: string
  method: 'Tunai' | 'Transfer'
  invoiceDiscount: string
  invoiceDiscountType: 'amount' | 'percent'
}
