import { describe, expect, it } from 'vitest'
import type { Service } from './models'
import { calculateCopy, calculatePrint, calculateUnit, tierForQuantity, validateCalculation, validateTiers } from './calculationEngine'
const copy: Service = { id: 'copy', code: 'FC', name: 'Fotokopi', category: 'Fotokopi', unit: 'lembar', kind: 'copy', price: 300, duplexPrice: 500, volumePricingEnabled: true, tiers: [{ minimumQuantity: 1, price: 300, duplexPrice: 500 }, { minimumQuantity: 100, price: 250, duplexPrice: 420 }, { minimumQuantity: 500, price: 200, duplexPrice: 350 }], active: true }
const print: Service = { ...copy, id: 'print', code: 'PR', name: 'Print', category: 'Print', kind: 'print', price: 700, duplexPrice: 1100, volumePricingEnabled: false, tiers: [] }
const unit: Service = { ...copy, id: 'bind', code: 'JL', name: 'Jilid', category: 'Jilid', kind: 'unit', unit: 'buku', price: 10000, duplexPrice: undefined, volumePricingEnabled: true, tiers: [{ minimumQuantity: 1, price: 10000 }, { minimumQuantity: 10, price: 9000 }] }
describe('Calculation engine fotokopi', () => {
  it('menghitung halaman ganjil per rangkap dan genap', () => {
    expect(calculateCopy({ kind: 'copy', service: copy, mode: 'pages', pages: 5, copies: 1, sidedness: 'duplex' })).toMatchObject({ quantity: 3, singleSidedSheets: 1, doubleSidedSheets: 2, grossSubtotal: 1300 })
    expect(calculateCopy({ kind: 'copy', service: copy, mode: 'pages', pages: 5, copies: 3, sidedness: 'duplex' })).toMatchObject({ quantity: 9, singleSidedSheets: 3, doubleSidedSheets: 6, grossSubtotal: 3900 })
    expect(calculateCopy({ kind: 'copy', service: copy, mode: 'pages', pages: 4, copies: 2, sidedness: 'duplex' })).toMatchObject({ quantity: 4, singleSidedSheets: 0, doubleSidedSheets: 4, grossSubtotal: 2000 })
  })
  it('menghitung satu sisi dan input lembar manual dengan tarif berbeda', () => {
    expect(calculateCopy({ kind: 'copy', service: copy, mode: 'pages', pages: 3, copies: 2, sidedness: 'single' }).grossSubtotal).toBe(1800)
    expect(calculateCopy({ kind: 'copy', service: copy, mode: 'sheets', singleSidedSheets: 3, doubleSidedSheets: 4 })).toMatchObject({ quantity: 7, grossSubtotal: 2900 })
  })
})
describe('Tier all-units per item', () => {
  it.each([[99, 1, 300], [100, 100, 250], [499, 100, 250], [500, 500, 200]])('memilih tier pada %i lembar', (quantity, minimum, price) => {
    expect(tierForQuantity(copy, quantity)?.minimumQuantity).toBe(minimum)
    expect(calculateCopy({ kind: 'copy', service: copy, mode: 'sheets', singleSidedSheets: quantity, doubleSidedSheets: 0 }).unitPrice).toBe(price)
  })
  it('memakai tier terpilih untuk dua tarif sisi tetapi tidak menyamakan tarifnya', () => {
    expect(calculateCopy({ kind: 'copy', service: copy, mode: 'sheets', singleSidedSheets: 1, doubleSidedSheets: 99 })).toMatchObject({ unitPrice: 250, duplexUnitPrice: 420, grossSubtotal: 41830 })
  })
  it('menonaktifkan tier bila layanan memilih nonaktif', () => {
    expect(calculateCopy({ kind: 'copy', service: { ...copy, volumePricingEnabled: false }, mode: 'sheets', singleSidedSheets: 100, doubleSidedSheets: 0 })).toMatchObject({ unitPrice: 300, tierMinimumQuantity: null, pricingSource: 'base' })
  })
  it('mendeteksi kuantitas minimum duplikat, awal bukan satu, pecahan dan tarif negatif', () => {
    expect(validateTiers([{ minimumQuantity: 1, price: 200 }, { minimumQuantity: 1, price: 100 }], false).length).toBeGreaterThan(0)
    expect(validateTiers([{ minimumQuantity: 2, price: 200 }], false).length).toBeGreaterThan(0)
    expect(validateTiers([{ minimumQuantity: 1.5, price: 200 }, { minimumQuantity: 3, price: -1 }], false)).toHaveLength(3)
  })
  it('menyimpan snapshot tarif dan minimum tier yang dipakai', () => {
    const result = calculateCopy({ kind: 'copy', service: copy, mode: 'sheets', singleSidedSheets: 120, doubleSidedSheets: 0 })
    expect(result.snapshot).toMatchObject({ serviceId: 'copy', quantity: 120, tierMinimumQuantity: 100, unitPrice: 250, pricingSource: 'tier', subtotal: 30000 })
  })
})
describe('Print, layanan satuan dan diskon', () => {
  it('menghitung print satu/dua sisi dengan tarif independen', () => {
    expect(calculatePrint({ kind: 'print', service: print, pages: 5, copies: 2, sidedness: 'duplex' })).toMatchObject({ singleSidedSheets: 2, doubleSidedSheets: 4, grossSubtotal: 5800 })
    expect(calculatePrint({ kind: 'print', service: print, pages: 5, copies: 1, sidedness: 'single' }).grossSubtotal).toBe(3500)
  })
  it('menghitung jilid, laminasi/scan sejenis dan custom per satuan dengan tier opsional', () => {
    expect(calculateUnit({ kind: 'unit', service: unit, quantity: 10 })).toMatchObject({ unitPrice: 9000, total: 90000 })
    expect(calculateUnit({ kind: 'unit', service: { ...unit, volumePricingEnabled: false }, quantity: 3 }).total).toBe(30000)
  })
  it('override satu sisi saja mempertahankan tarif grosir dua sisi', () => {
    const result = calculateCopy({ kind: 'copy', service: copy, mode: 'sheets', singleSidedSheets: 100, doubleSidedSheets: 0, manualSingleSidedPrice: 777 })
    expect(result).toMatchObject({ automaticUnitPrice: 250, automaticDuplexUnitPrice: 420, unitPrice: 777, duplexUnitPrice: 420, total: 77700, snapshot: { singleSidedOverride: 777 } })
    expect(result.snapshot).not.toHaveProperty('doubleSidedOverride')
  })
  it('override dua sisi saja mempertahankan tarif grosir satu sisi', () => {
    const result = calculateCopy({ kind: 'copy', service: copy, mode: 'sheets', singleSidedSheets: 0, doubleSidedSheets: 100, manualDoubleSidedPrice: 888 })
    expect(result).toMatchObject({ unitPrice: 250, duplexUnitPrice: 888, total: 88800, snapshot: { doubleSidedOverride: 888 } })
    expect(result.snapshot).not.toHaveProperty('singleSidedOverride')
  })
  it('menerapkan kedua override secara independen dan menyimpan snapshot aktual plus otomatis', () => {
    const result = calculateCopy({ kind: 'copy', service: copy, mode: 'sheets', singleSidedSheets: 50, doubleSidedSheets: 50, manualSingleSidedPrice: 777, manualDoubleSidedPrice: 888 })
    expect(result.total).toBe(83250)
    expect(result.snapshot).toMatchObject({ automaticUnitPrice: 250, automaticDuplexUnitPrice: 420, unitPrice: 777, duplexUnitPrice: 888, singleSidedOverride: 777, doubleSidedOverride: 888, pricingSource: 'manual' })
  })
  it('menghitung override satu sisi untuk ganjil per rangkap dan genap dengan banyak rangkap', () => {
    expect(calculateCopy({ kind: 'copy', service: copy, mode: 'pages', pages: 5, copies: 3, sidedness: 'duplex', manualSingleSidedPrice: 777 })).toMatchObject({ quantity: 9, singleSidedSheets: 3, doubleSidedSheets: 6, grossSubtotal: 5331 })
    expect(calculateCopy({ kind: 'copy', service: copy, mode: 'pages', pages: 4, copies: 4, sidedness: 'duplex', manualDoubleSidedPrice: 888 })).toMatchObject({ quantity: 8, singleSidedSheets: 0, doubleSidedSheets: 8, grossSubtotal: 7104 })
  })
  it('mendukung override independen pada print', () => {
    expect(calculatePrint({ kind: 'print', service: print, pages: 5, copies: 2, sidedness: 'duplex', manualDoubleSidedPrice: 900 })).toMatchObject({ unitPrice: 700, duplexUnitPrice: 900, grossSubtotal: 5000 })
  })
  it('menerapkan diskon nominal/persen setelah tier dan membatasi diskon subtotal', () => {
    expect(calculateCopy({ kind: 'copy', service: copy, mode: 'sheets', singleSidedSheets: 100, doubleSidedSheets: 0, discount: { type: 'percent', value: 10 } })).toMatchObject({ grossSubtotal: 25000, discountAmount: 2500, total: 22500 })
    expect(calculateUnit({ kind: 'unit', service: unit, quantity: 1, discount: { type: 'amount', value: 1000 } }).total).toBe(9000)
    expect(validateCalculation({ kind: 'unit', service: unit, quantity: 1, discount: { type: 'amount', value: 10001 } })[0]?.field).toBe('Diskon')
  })
})
describe('Validasi input', () => {
  it.each([0, -1, 1.5, Number.NaN])('menolak jumlah halaman invalid %s', pages => {
    expect(validateCalculation({ kind: 'copy', service: copy, mode: 'pages', pages, copies: 1, sidedness: 'single' })).not.toHaveLength(0)
  })
  it('menolak rangkap pecahan, semua lembar nol, nilai kosong/NaN, dan tarif negatif', () => {
    expect(validateCalculation({ kind: 'copy', service: copy, mode: 'pages', pages: 2, copies: 0.5, sidedness: 'duplex' })).not.toHaveLength(0)
    expect(validateCalculation({ kind: 'copy', service: copy, mode: 'sheets', singleSidedSheets: 0, doubleSidedSheets: 0 })).not.toHaveLength(0)
    expect(validateCalculation({ kind: 'print', service: print, pages: Number(''), copies: 1, sidedness: 'single' })).not.toHaveLength(0)
    expect(validateCalculation({ kind: 'unit', service: unit, quantity: 1, manualUnitPrice: -1 })).not.toHaveLength(0)
    expect(validateCalculation({ kind: 'copy', service: copy, mode: 'sheets', singleSidedSheets: 1, doubleSidedSheets: 0, manualSingleSidedPrice: -1 })).not.toHaveLength(0)
    expect(validateCalculation({ kind: 'copy', service: copy, mode: 'sheets', singleSidedSheets: 1, doubleSidedSheets: 0, manualDoubleSidedPrice: 1.5 })).not.toHaveLength(0)
    expect(validateCalculation({ kind: 'print', service: print, pages: 1, copies: 1, sidedness: 'single', manualSingleSidedPrice: Number.NaN })).not.toHaveLength(0)
  })
  it('membedakan field kosong dari nol saat membaca input teks', async () => {
    const { parseIntegerInput } = await import('./calculationEngine')
    expect(Number.isNaN(parseIntegerInput(''))).toBe(true)
    expect(parseIntegerInput('0')).toBe(0)
  })
  it('menolak tier rusak sebelum digunakan dan menerima input tier nonaktif sebagai data tersimpan', () => {
    expect(() => calculateUnit({ kind: 'unit', service: { ...unit, tiers: [{ minimumQuantity: 1, price: -2 }] }, quantity: 2 })).toThrow()
    expect(calculateUnit({ kind: 'unit', service: { ...unit, volumePricingEnabled: false, tiers: [{ minimumQuantity: 1.5, price: -2 }] }, quantity: 2 }).total).toBe(20000)
  })
})
