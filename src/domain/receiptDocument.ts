import { discountLabel } from './discountPresentation'
import { paperDimensions } from './paperSizes'
import type { AppSettings, LineItem, Transaction } from './models'
import { debt, paid, total } from './calculations'
import { rupiah, transactionLabel } from '../lib/format'

export interface ReceiptLine {
  label: string
  quantity: number
  unit: string
  unitPrice: number
  amount: number
}

export interface ReceiptRow {
  groupKey?: string
  itemName?: string
  name: string
  lines: ReceiptLine[]
  amount: number
  discount: number
  discountLabel?: string
  internalDetails: string[]
}

/** Kelompok tampilan saja: setiap snapshot, tarif dan diskon item tetap terpisah. */
export function groupReceiptRows(rows:ReceiptRow[]) {
  const groups:{key:string;name:string;rows:ReceiptRow[];amount:number}[]=[]
  const byKey=new Map<string,typeof groups[number]>()
  for(const row of rows){
    const key=row.groupKey??row.name
    let group=byKey.get(key)
    if(!group){group={key,name:row.name,rows:[],amount:0};byKey.set(key,group);groups.push(group)}
    group.rows.push(row);group.amount+=row.amount
  }
  return groups
}

export interface ReceiptDocument {
  title: string
  businessName: string
  address: string
  whatsapp: string
  logoDataUrl?: string
  invoiceNumber: string
  date: string
  customer?: string
  header: string
  footer: string
  note?: string
  status: string
  rows: ReceiptRow[]
  subtotal: number
  discount: number
  discountLabel?: string
  total: number
  received: number
  change: number
  remaining: number
  paperFormat: string
  customWidthMm?: number
  customHeightMm?: number
  margins: AppSettings['receiptTemplate']['margins']
}

const itemAmount = (item: LineItem) => item.calculation
  ? item.calculation.subtotal - item.calculation.discountAmount
  : item.quantity * item.price - (item.discount ?? 0)

function receiptLines(item: LineItem, amount: number): ReceiptLine[] {
  const snapshot = item.calculation
  if (snapshot) {
    if(snapshot.itemType)return [{label:item.name,quantity:snapshot.quantity,unit:snapshot.unit,unitPrice:snapshot.unitPrice,amount:snapshot.subtotal}]
    const lines: ReceiptLine[] = []
    if (snapshot.singleSidedSheets > 0) {
      lines.push({ label: 'Satu sisi', quantity: snapshot.singleSidedSheets, unit: snapshot.unit, unitPrice: snapshot.unitPrice, amount: snapshot.singleSidedSheets * snapshot.unitPrice })
    }
    if (snapshot.doubleSidedSheets > 0) {
      const unitPrice = snapshot.duplexUnitPrice ?? snapshot.automaticDuplexUnitPrice ?? 0
      lines.push({ label: 'Dua sisi', quantity: snapshot.doubleSidedSheets, unit: snapshot.unit, unitPrice, amount: snapshot.doubleSidedSheets * unitPrice })
    }
    if (lines.length) return lines
    return [{ label: item.name, quantity: snapshot.quantity, unit: snapshot.unit, unitPrice: snapshot.unitPrice, amount }]
  }
  return [{ label: item.name, quantity: item.quantity, unit: 'satuan', unitPrice: item.price, amount: item.quantity * item.price }]
}

function internalPricingDetails(item: LineItem) {
  const snapshot = item.calculation
  if (!snapshot) return []
  if(snapshot.itemType)return [`Tarif otomatis per ${snapshot.unit}: ${rupiah(snapshot.automaticUnitPrice)}; tarif aktual: ${rupiah(snapshot.unitPrice)}`]
  const details = [
    `Tarif otomatis satu sisi: ${rupiah(snapshot.automaticUnitPrice)}; tarif aktual: ${rupiah(snapshot.unitPrice)}`,
  ]
  if (snapshot.automaticDuplexUnitPrice !== undefined || snapshot.duplexUnitPrice !== undefined) {
    details.push(`Tarif otomatis dua sisi: ${rupiah(snapshot.automaticDuplexUnitPrice ?? 0)}; tarif aktual: ${rupiah(snapshot.duplexUnitPrice ?? snapshot.automaticDuplexUnitPrice ?? 0)}`)
  }
  if (snapshot.tierMinimumQuantity) details.push(`Harga grosir mulai ${snapshot.tierMinimumQuantity} ${snapshot.unit}`)
  if (snapshot.singleSidedOverride !== undefined) details.push('Override tarif satu sisi aktif')
  if (snapshot.doubleSidedOverride !== undefined) details.push('Override tarif dua sisi aktif')
  return details
}

export function createReceiptDocument(transaction: Transaction, settings: AppSettings): ReceiptDocument {
  const actualPaid = paid(transaction)
  const invoiceTotal = total(transaction)
  const rows = transaction.items.map(item => {
    const amount = itemAmount(item)
    const paperSize = item.paperSize?.trim()
    const nameAlreadyIncludesSize = paperSize && item.name.toLocaleLowerCase('id-ID').includes(paperSize.toLocaleLowerCase('id-ID'))
    const name = paperSize && !nameAlreadyIncludesSize ? `${item.name} ${paperSize}` : item.name
    const lines = receiptLines(item, amount).filter(line => line.quantity > 0)
    if (!item.calculation && lines[0]) lines[0].label = name
    return {
      groupKey:JSON.stringify([item.calculation?.serviceId??item.name,paperSize??'']),
      ...(item.itemName?.trim()?{itemName:item.itemName.trim()}:{}),
      name,
      lines,
      amount,
      discountLabel:discountLabel(item.discountInput,item.calculation?.discountAmount??item.discount??0,item.calculation?.subtotal??item.quantity*item.price,'Diskon item'),
      discount: Math.max(0, (item.calculation?.subtotal ?? item.quantity * item.price) - amount),
      internalDetails: internalPricingDetails(item),
    }
  }).filter(row => row.lines.length > 0)
  return {
    title: settings.receiptTemplate.paperFormat,
    businessName: settings.businessProfile.name || 'NotaCopy',
    address: settings.businessProfile.address,
    whatsapp: settings.businessProfile.whatsapp,
    ...(settings.businessProfile.logoDataUrl ? { logoDataUrl: settings.businessProfile.logoDataUrl } : {}),
    invoiceNumber: transactionLabel(transaction),
    date: new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(transaction.date)),
    ...(settings.receiptTemplate.showCustomer && transaction.customer ? { customer: transaction.customer } : {}),
    header: settings.receiptTemplate.header,
    footer: settings.receiptTemplate.footer,
    ...(settings.receiptTemplate.showNote && transaction.notes ? { note: transaction.notes } : {}),
    status: transaction.status === 'Dibatalkan' ? 'DIBATALKAN' : actualPaid >= invoiceTotal ? 'LUNAS' : actualPaid > 0 ? 'BAYAR SEBAGIAN' : 'BELUM BAYAR',
    rows,
    subtotal: rows.reduce((sum, row) => sum + row.amount, 0),
    discount: transaction.discount,
    discountLabel: discountLabel(transaction.discountInput,transaction.discount,rows.reduce((sum,row)=>sum+row.amount,0)),
    total: invoiceTotal,
    received: actualPaid,
    change: Math.max(0, actualPaid - invoiceTotal),
    remaining: debt(transaction),
    paperFormat: settings.receiptTemplate.paperFormat,
    customWidthMm: settings.receiptTemplate.customWidthMm,
    customHeightMm: settings.receiptTemplate.customHeightMm,
    margins: settings.receiptTemplate.margins,
  }
}

export function receiptPaperDimensions(paperFormat: string, customWidthMm = 210, customHeightMm = 330) {
  const sizes: Record<string, [number, number]> = {
    
    'Thermal 58 mm': [58, 2000], 'Thermal 80 mm': [80, 2000],
  }
  return paperDimensions(paperFormat) ?? sizes[paperFormat] ?? [customWidthMm, customHeightMm]
}

export function receiptPageHeightMm(document: ReceiptDocument) {
  if (!document.paperFormat.startsWith('Thermal')) return receiptPaperDimensions(document.paperFormat, document.customWidthMm, document.customHeightMm)[1]
  const [width] = receiptPaperDimensions(document.paperFormat, document.customWidthMm, document.customHeightMm)
  const charactersPerLine = width <= 58 ? 24 : 36
  const values = [document.businessName, document.address, document.whatsapp, document.header, document.footer, document.note ?? '', document.customer ?? '', document.invoiceNumber]
  const textLines = values.reduce((sum, value) => sum + Math.max(1, Math.ceil(value.length / charactersPerLine)), 0)
  const rowLines = document.rows.reduce((sum, row) => sum + 1 + (row.itemName?Math.ceil(row.itemName.length/charactersPerLine):0) + row.lines.reduce((lineSum, line) => lineSum + 2 + Math.ceil(`${line.label}: ${line.quantity} ${line.unit} × ${rupiah(line.unitPrice)} = ${rupiah(line.amount)}`.length / charactersPerLine), 0), 0)+groupReceiptRows(document.rows).filter(group=>group.rows.length>1).length
  return Math.ceil(Math.max(90, 60 + (textLines + rowLines + 7) * 4.6 + document.margins.top + document.margins.bottom))
}
