import type { Discount, PriceSnapshot, PriceTier, Service, ServiceKind } from './models'

export type CalculationInput =
  | { kind: 'copy'; service: Service; mode: 'pages'; pages: number; copies: number; sidedness: 'single' | 'duplex'; manualSingleSidedPrice?: number; manualDoubleSidedPrice?: number; discount?: Discount }
  | { kind: 'copy'; service: Service; mode: 'sheets'; singleSidedSheets: number; doubleSidedSheets: number; manualSingleSidedPrice?: number; manualDoubleSidedPrice?: number; discount?: Discount }
  | { kind: 'print'; service: Service; pages: number; copies: number; sidedness: 'single' | 'duplex'; manualSingleSidedPrice?: number; manualDoubleSidedPrice?: number; discount?: Discount }
  | { kind: 'unit'; service: Service; quantity: number; manualUnitPrice?: number; discount?: Discount }

export interface CalculationResult {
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
  pricingSource: PriceSnapshot['pricingSource']
  grossSubtotal: number
  discountAmount: number
  total: number
  snapshot: PriceSnapshot
}
export interface ValidationIssue { field: string; message: string }
export function parseIntegerInput(value: string): number { if (value.trim() === '') return Number.NaN; return Number(value) }
/** Jumlah/diskon kosong berarti nol. Jangan dipakai untuk tarif yang belum diatur. */
export function parseQuantityInput(value:string):number { return value.trim()===''?0:parseIntegerInput(value) }
const invalid = (field: string, message: string): never => { throw new Error(`${field}: ${message}`) }
function integer(value: number, field: string, minimum: number) { if (!Number.isFinite(value) || !Number.isInteger(value) || value < minimum) invalid(field, `Masukkan bilangan bulat minimal ${minimum}.`) }
function validateService(service: Service, expected: ServiceKind) {
  if (service.kind !== expected) invalid('Layanan', 'Jenis layanan tidak sesuai dengan kalkulator.')
  if (!service.name.trim()) invalid('Layanan', 'Nama layanan wajib diisi.')
  integer(service.price, 'Tarif satu sisi/dasar', 0)
  if (expected === 'copy' || (expected === 'print' && service.duplexPrice !== undefined)) integer(service.duplexPrice ?? 0, 'Tarif dua sisi', 0)
  validateTiers(service.tiers, expected === 'copy' || expected === 'print')
}
export function validateTiers(tiers: PriceTier[], hasDuplex: boolean): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  if (!Array.isArray(tiers)) return [{ field: 'Tingkat harga', message: 'Daftar harga bertingkat tidak valid.' }]
  const sorted = [...tiers].sort((a, b) => a.minimumQuantity - b.minimumQuantity)
  if(tiers.some(t=>t.maximumQuantity!==undefined)&&tiers.some(t=>t.maximumQuantity===undefined))issues.push({field:'Tingkat harga',message:'Simpan seluruh rentang dengan batas akhir yang jelas atau tanpa batas.'})
  if (sorted.length && sorted[0]!.minimumQuantity !== 1) issues.push({ field: 'minimumQuantity', message: 'Tingkat harga pertama harus dimulai dari kuantitas 1.' })
  sorted.forEach((tier, index) => {
    if (tier.maximumQuantity !== undefined && tier.maximumQuantity !== null && (!Number.isSafeInteger(tier.maximumQuantity) || tier.maximumQuantity < tier.minimumQuantity)) issues.push({field:`tiers.${index}.maximumQuantity`,message:'Batas akhir harus bulat dan minimal sama dengan batas awal.'})
    if (index > 0 && sorted[index-1]!.maximumQuantity !== undefined && (sorted[index-1]!.maximumQuantity === null || sorted[index-1]!.maximumQuantity! >= tier.minimumQuantity)) issues.push({field:`tiers.${index}.minimumQuantity`,message:'Rentang harga tidak boleh bertumpuk.'})
    if (!Number.isInteger(tier.minimumQuantity) || tier.minimumQuantity < 1) issues.push({ field: `tiers.${index}.minimumQuantity`, message: 'Minimum kuantitas harus bilangan bulat positif.' })
    if (!Number.isInteger(tier.price) || tier.price < 0) issues.push({ field: `tiers.${index}.price`, message: Number.isNaN(tier.price)?'Isi tarif terlebih dahulu.':'Gunakan angka bulat, minimal Rp0.' })
    if (hasDuplex && tier.duplexPrice !== undefined && (!Number.isInteger(tier.duplexPrice) || tier.duplexPrice < 0)) issues.push({ field: `tiers.${index}.duplexPrice`, message: Number.isNaN(tier.duplexPrice)?'Isi tarif dua sisi.':'Gunakan angka bulat, minimal Rp0.' })
    if (index > 0 && tier.minimumQuantity === sorted[index - 1]!.minimumQuantity) issues.push({ field: `tiers.${index}.minimumQuantity`, message: 'Minimum kuantitas tidak boleh duplikat.' })
  })
  return issues
}
export function tierForQuantity(service: Service, quantity: number): PriceTier | null {
  integer(quantity, 'Kuantitas', 1)
  if (!service.volumePricingEnabled || !service.tiers.length) return null
  const issues = validateTiers(service.tiers, service.kind !== 'unit')
  if (issues.length) invalid(issues[0]!.field, issues[0]!.message)
  const sorted = [...service.tiers].sort((a, b) => a.minimumQuantity - b.minimumQuantity)
  return [...sorted].reverse().find(tier => tier.minimumQuantity <= quantity && (tier.maximumQuantity === undefined || tier.maximumQuantity === null || quantity <= tier.maximumQuantity)) ?? null
}
function discountAmount(discount: Discount | undefined, subtotal: number) {
  if (!discount) return 0
  integer(discount.value, 'Diskon', 0)
  if (discount.type === 'percent' && discount.value > 100) invalid('Diskon', 'Persentase diskon maksimal 100%.')
  const amount = discount.type === 'percent' ? Math.round(subtotal * discount.value / 100) : discount.value
  if (amount > subtotal) invalid('Diskon', 'Diskon tidak boleh melebihi subtotal.')
  return amount
}
function calculate(input: CalculationInput, data: { quantity: number; single: number; double: number }) {
  validateService(input.service, input.kind)
  integer(data.quantity, 'Kuantitas', 1)
  const tier = tierForQuantity(input.service, data.quantity)
  const automaticUnitPrice = tier?.price ?? input.service.price
  const automaticDuplexUnitPrice = input.service.kind === 'unit' ? undefined : tier?.duplexPrice ?? input.service.duplexPrice ?? automaticUnitPrice
  const singleSidedOverride = input.kind === 'unit' ? input.manualUnitPrice : input.manualSingleSidedPrice
  const doubleSidedOverride = input.kind === 'unit' ? undefined : input.manualDoubleSidedPrice
  if (singleSidedOverride !== undefined) integer(singleSidedOverride, input.kind === 'unit' ? 'Tarif manual' : 'Tarif manual satu sisi', 0)
  if (doubleSidedOverride !== undefined) integer(doubleSidedOverride, 'Tarif manual dua sisi', 0)
  const unitPrice = singleSidedOverride ?? automaticUnitPrice
  const duplexUnitPrice = input.service.kind === 'unit' ? undefined : doubleSidedOverride ?? automaticDuplexUnitPrice
  if (duplexUnitPrice !== undefined) integer(duplexUnitPrice, 'Tarif dua sisi', 0)
  const pricingSource = singleSidedOverride !== undefined || doubleSidedOverride !== undefined ? 'manual' : tier ? 'tier' : 'base'
  const grossSubtotal = data.single * unitPrice + data.double * (duplexUnitPrice ?? unitPrice)
  if (!Number.isSafeInteger(grossSubtotal)) invalid('Subtotal', 'Nilai melampaui batas perhitungan aman.')
  const discount = discountAmount(input.discount, grossSubtotal)
  const snapshot: PriceSnapshot = {
    serviceId: input.service.id,
    serviceName: input.service.name,
    unit: input.service.unit,
    quantity: data.quantity,
    singleSidedSheets: data.single,
    doubleSidedSheets: data.double,
    tierMinimumQuantity: tier?.minimumQuantity ?? null,
    ...(tier?.maximumQuantity !== undefined ? {tierMaximumQuantity:tier.maximumQuantity} : {}),
    automaticUnitPrice,
    ...(automaticDuplexUnitPrice === undefined ? {} : { automaticDuplexUnitPrice }),
    unitPrice,
    ...(duplexUnitPrice === undefined ? {} : { duplexUnitPrice }),
    ...(singleSidedOverride === undefined ? {} : { singleSidedOverride }),
    ...(doubleSidedOverride === undefined ? {} : { doubleSidedOverride }),
    pricingSource,
    subtotal: grossSubtotal,
    discountAmount: discount,
  }
  return { quantity: data.quantity, singleSidedSheets: data.single, doubleSidedSheets: data.double, tierMinimumQuantity: snapshot.tierMinimumQuantity, automaticUnitPrice, ...(automaticDuplexUnitPrice === undefined ? {} : { automaticDuplexUnitPrice }), unitPrice, ...(duplexUnitPrice === undefined ? {} : { duplexUnitPrice }), ...(singleSidedOverride === undefined ? {} : { singleSidedOverride }), ...(doubleSidedOverride === undefined ? {} : { doubleSidedOverride }), pricingSource, grossSubtotal, discountAmount: discount, total: grossSubtotal - discount, snapshot } satisfies CalculationResult
}
export function calculateCopy(input: Extract<CalculationInput, { kind: 'copy' }>): CalculationResult {
  if (input.mode === 'pages') {
    integer(input.pages, 'Jumlah halaman', 1); integer(input.copies, 'Jumlah rangkap', 1)
    const double = input.sidedness === 'duplex' ? Math.floor(input.pages / 2) * input.copies : 0
    const single = input.sidedness === 'duplex' ? (input.pages % 2) * input.copies : input.pages * input.copies
    return calculate(input, { quantity: single + double, single, double })
  }
  integer(input.singleSidedSheets, 'Lembar satu sisi', 0); integer(input.doubleSidedSheets, 'Lembar dua sisi', 0)
  if (input.singleSidedSheets + input.doubleSidedSheets < 1) invalid('Jumlah lembar', 'Masukkan minimal satu lembar fisik.')
  return calculate(input, { quantity: input.singleSidedSheets + input.doubleSidedSheets, single: input.singleSidedSheets, double: input.doubleSidedSheets })
}
export function calculatePrint(input: Extract<CalculationInput, { kind: 'print' }>): CalculationResult {
  integer(input.pages, 'Jumlah halaman', 1); integer(input.copies, 'Jumlah rangkap', 1)
  const double = input.sidedness === 'duplex' ? Math.floor(input.pages / 2) * input.copies : 0
  const single = input.sidedness === 'duplex' ? (input.pages % 2) * input.copies : input.pages * input.copies
  return calculate(input, { quantity: single + double, single, double })
}
export function calculateUnit(input: Extract<CalculationInput, { kind: 'unit' }>): CalculationResult {
  integer(input.quantity, 'Kuantitas layanan', 1)
  return calculate(input, { quantity: input.quantity, single: input.quantity, double: 0 })
}
export function validateCalculation(input: CalculationInput): ValidationIssue[] {
  try { if (input.kind === 'copy') calculateCopy(input); else if (input.kind === 'print') calculatePrint(input); else calculateUnit(input); return [] }
  catch (error) { const message = error instanceof Error ? error.message : 'Input tidak valid.'; const [field, ...rest] = message.split(': '); return [{ field: field ?? 'Input', message: rest.join(': ') || message }] }
}
