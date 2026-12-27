import { describe, expect, it } from 'vitest'
import { demoSettings } from './defaultSettings'
import { createReceiptDocument, receiptPageHeightMm, receiptPaperDimensions } from './receiptDocument'
import { createDemo } from '../repositories/mock/data'

describe('Receipt document', () => {
  it('uses stored transaction amounts and displays a partial payment as unpaid balance', () => {
    const transaction = createDemo(new Date(2026, 11, 25, 10))[0]!
    const receipt = createReceiptDocument(transaction, demoSettings)
    expect(receipt.total).toBe(70000)
    expect(receipt.received).toBe(30000)
    expect(receipt.remaining).toBe(40000)
    expect(receipt.status).toBe('BAYAR SEBAGIAN')
    expect(receipt.rows[0]?.internalDetails.some(detail => detail.includes('override'))).toBe(false)
  })

  it('uses the saved snapshot when master price changes and excludes cancelled payments', () => {
    const transaction = createDemo(new Date(2026, 11, 25, 10))[0]!
    transaction.items[0]!.calculation = { serviceId: 'print-color', serviceName: 'Print warna A4', unit: 'lembar', quantity: 20, singleSidedSheets: 20, doubleSidedSheets: 0, tierMinimumQuantity: null, automaticUnitPrice: 2500, unitPrice: 2500, pricingSource: 'base', subtotal: 50000, discountAmount: 0 }
    const savedAmount = 50000
    transaction.items[0]!.price = 999999
    transaction.payments[0]!.cancelled = true
    const receipt = createReceiptDocument(transaction, demoSettings)
    expect(receipt.rows[0]?.amount).toBe(savedAmount)
    expect(receipt.received).toBe(0)
    expect(receipt.remaining).toBe(receipt.total)
    expect(receipt.status).toBe('BELUM BAYAR')
  })

  it('marks canceled invoices and keeps approved physical paper dimensions', () => {
    const transaction = createDemo(new Date(2026, 11, 25, 10))[0]!
    transaction.status = 'Dibatalkan'
    expect(createReceiptDocument(transaction, demoSettings).status).toBe('DIBATALKAN')
    expect(receiptPaperDimensions('F4')).toEqual([210, 330])
    expect(receiptPaperDimensions('Custom', 100, 180)).toEqual([100, 180])
    const longReceipt = createReceiptDocument({ ...transaction, items: Array.from({ length: 30 }, (_, index) => ({ name: `Nama layanan panjang ${index}`, quantity: 1, price: 1000 })) }, demoSettings)
    expect(receiptPageHeightMm(longReceipt)).toBeGreaterThan(90)
  })

  it('shows customer-facing independent side prices without internal tier or override metadata', () => {
    const transaction = createDemo(new Date(2026, 11, 25, 10))[0]!
    transaction.customer = undefined
    transaction.items = [{
      name: 'Fotokopi', paperSize: 'A4', quantity: 5, price: 777,
      calculation: { serviceId: 'copy-a4', serviceName: 'Fotokopi', unit: 'lembar', quantity: 5, singleSidedSheets: 3, doubleSidedSheets: 2, tierMinimumQuantity: 100, automaticUnitPrice: 250, automaticDuplexUnitPrice: 350, unitPrice: 777, duplexUnitPrice: 888, singleSidedOverride: 777, doubleSidedOverride: 888, pricingSource: 'manual', subtotal: 4107, discountAmount: 0 },
    }]
    transaction.discount = 0
    transaction.payments = []
    const receipt = createReceiptDocument(transaction, demoSettings)
    expect(receipt.customer).toBeUndefined()
    expect(receipt.rows[0]?.name).toBe('Fotokopi A4')
    expect(receipt.rows[0]?.lines).toEqual([
      { label: 'Satu sisi', quantity: 3, unit: 'lembar', unitPrice: 777, amount: 2331 },
      { label: 'Dua sisi', quantity: 2, unit: 'lembar', unitPrice: 888, amount: 1776 },
    ])
    expect(receipt.rows[0]?.internalDetails.join(' ')).toContain('Harga grosir')
    expect(receipt.rows[0]?.internalDetails.join(' ')).toContain('Override tarif')
    expect(JSON.stringify(receipt.rows[0]?.lines)).not.toMatch(/otomatis|override|tier/i)
    expect(receipt.status).toBe('BELUM BAYAR')
  })

  it('omits zero-quantity lines and zero discount, change, and balance from customer rows/summary values', () => {
    const transaction = createDemo(new Date(2026, 11, 25, 10))[0]!
    transaction.items = [{ name: 'Laminasi', quantity: 2, price: 1500, paperSize: 'A4' }]
    transaction.payments = [{ id: 'paid-full', amount: 3000, date: transaction.date, method: 'Tunai' }]
    transaction.discount = 0
    const receipt = createReceiptDocument(transaction, demoSettings)
    expect(receipt.rows[0]?.name).toBe('Laminasi A4')
    expect(receipt.rows[0]?.lines).toEqual([{ label: 'Laminasi A4', quantity: 2, unit: 'satuan', unitPrice: 1500, amount: 3000 }])
    expect(receipt.discount).toBe(0)
    expect(receipt.change).toBe(0)
    expect(receipt.remaining).toBe(0)
    expect(receipt.status).toBe('LUNAS')
  })

  it('keeps valid invoice statuses for partial payment and overpayment change', () => {
    const transaction = createDemo(new Date(2026, 11, 25, 10))[0]!
    const partial = createReceiptDocument({ ...transaction, payments: [{ id: 'dp', amount: 1000, date: transaction.date, method: 'Tunai' }] }, demoSettings)
    expect(partial.status).toBe('BAYAR SEBAGIAN')
    expect(partial.remaining).toBe(partial.total - 1000)
    const overpaid = createReceiptDocument({ ...transaction, items: [{ name: 'Cetak', quantity: 1, price: 1000 }], discount: 0, payments: [{ id: 'cash', amount: 1500, date: transaction.date, method: 'Tunai' }] }, demoSettings)
    expect(overpaid.status).toBe('LUNAS')
    expect(overpaid.change).toBe(500)
    expect(overpaid.remaining).toBe(0)
  })

  it('shows item discount separately so visible service details still reconcile with subtotal', () => {
    const transaction = createDemo(new Date(2026, 11, 25, 10))[0]!
    transaction.items = [{ name: 'Laminasi', quantity: 2, price: 1500, discount: 500 }]
    transaction.discount = 0
    const receipt = createReceiptDocument(transaction, demoSettings)
    expect(receipt.rows[0]?.lines[0]?.amount).toBe(3000)
    expect(receipt.rows[0]?.discount).toBe(500)
    expect(receipt.rows[0]?.amount).toBe(2500)
    expect(receipt.subtotal).toBe(2500)
  })
})
