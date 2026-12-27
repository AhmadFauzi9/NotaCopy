import { describe, expect, it } from 'vitest'
import { normalizeInput } from './normalizer'
import { parseSmartInput } from './parser'
import { proposalToItem } from './adapter'
import { itemCalculation } from '../../../domain/invoiceCalculation'
import { services, paperSizes } from '../../../repositories/mock/data'
import type { SmartCatalog } from './types'

const catalog: SmartCatalog = { services, paperSizes }
function proposal(text: string) {
  const result = parseSmartInput(text, catalog)
  if (result.type !== 'items') throw Error(JSON.stringify(result))
  return result.items[0]!
}
describe('Smart Input offline', () => {
  it.each([
    ['Potocopy A4 1 sisi 5 lbr', '5', '0'],
    ['FC A4 satu sisi lima lembar', '5', '0'],
    ['Fotocopy A4 dua sisi sembilan lembar', '0', '9'],
    ['FC A4 1 sisi 5 lembar dan 2 sisi 9 lembar', '5', '9'],
    ['Fotokopi A4 3 lembar satu sisi dan 2 lembar dua sisi', '3', '2'],
  ])('memahami sinonim dan sisi: %s', (text, single, double) => {
    const parsed = proposal(text)
    const item = proposalToItem(parsed, catalog)
    expect(item.quantity).toBe(single)
    expect(item.doubleQuantity).toBe(double)
    expect(itemCalculation(item, catalog.services)?.quantity).toBe(Number(single) + Number(double))
  })
  it.each([['sembilan', '9'],['dua puluh ribu','20000'],['seratus tiga puluh enam','136'],['Rp20.000','20000'],['20rb','20000'],['500','500']])('normalisasi %s', (input, expected) => expect(normalizeInput(input).text).toBe(expected))
  it('menghitung halaman ganjil per rangkap lewat engine aktual', () => {
    const p = proposal('Fotokopi F4 25 halaman 136 rangkap bolak-balik')
    const result = itemCalculation(proposalToItem(p, catalog), catalog.services)!
    expect(result.singleSidedSheets).toBe(136)
    expect(result.doubleSidedSheets).toBe(1632)
    expect(result.quantity).toBe(1768)
  })
  it('multi-layanan dan gabungan sisi tidak dipecah menjadi tier terpisah', () => {
    const result = parseSmartInput('Fotokopi F4 satu sisi 50 lembar, dua sisi 100 lembar, tambah jilid dua', catalog)
    expect(result.type).toBe('items')
    if (result.type !== 'items') return
    expect(result.items).toHaveLength(2)
    expect(result.items[0]?.single).toBe('50')
    expect(result.items[0]?.double).toBe('100')
    expect(result.items[1]?.serviceId).toBe('bind')
    expect(result.items[1]?.quantity).toBe('2')
  })
  it.each(['Fotokopi', 'Print 20', 'Print warna A4 10 lembar', 'Fotokopi A4 7 halaman dua sisi'])('tidak menebak input kurang lengkap %s', text => {
    expect(() => proposalToItem(proposal(text), catalog)).toThrow()
  })
  it.each(['Fotokopi A4 -5 lembar satu sisi','Fotokopi A4 0 lembar satu sisi','Fotokopi A4 1,5 lembar satu sisi','Fotokopi A4 1.5 lembar satu sisi'])('menolak angka tidak valid %s', text => {
    const result = parseSmartInput(text, catalog)
    if (result.type === 'items') expect(() => proposalToItem(result.items[0]!, catalog)).toThrow()
    else expect(result.type).toBe('clarify')
  })
  it.each([99,100,499,500])('menggunakan tarif grosir aktual pada %i lembar dan override independen', count => {
    const p = proposal(`Fotokopi A4 ${count} lembar satu sisi`)
    const item = proposalToItem(p, catalog)
    expect(itemCalculation(item, services)?.total).toBe(count * (count >= 500 ? 200 : count >= 100 ? 250 : 300))
    const manual = itemCalculation(proposalToItem({ ...p, manualSingle: '777' }, catalog), services)!
    expect(manual.unitPrice).toBe(777)
    expect(manual.duplexUnitPrice).toBe(manual.automaticDuplexUnitPrice)
  })
  it.each([
    ['Print warna A4 10 lembar satu sisi', 'color', 10, 25000],
    ['Print hitam putih A4 10 lembar dua sisi', 'print', 10, 8000],
    ['Jilid 2 buah', 'bind', 2, 24000],
    ['Laminasi A4 3 lembar', 'laminate', 3, 15000],
    ['Scan 10 halaman', 'scan', 10, 10000],
  ])('layanan aktual %s', (text, id, quantity, total) => {
    const p = proposal(text)
    expect(p.serviceId).toBe(id)
    const item = proposalToItem(p, catalog)
    expect(itemCalculation(item, services)?.quantity).toBe(quantity)
    expect(itemCalculation(item, services)?.total).toBe(total)
  })
  it('menggunakan katalog custom dan tidak memilih layanan nonaktif', () => {
    const custom = { ...services.find(s => s.id === 'bind')!, id: 'jld-qa', code: 'JIL-99', name: 'Jilid Hardcover', price: 34567 }
    const result = parseSmartInput('Jilid Hardcover 2 buku', { ...catalog, services: [custom] })
    expect(result.type).toBe('items')
    if (result.type === 'items') expect(itemCalculation(proposalToItem(result.items[0]!, { ...catalog, services: [custom] }), [custom])?.total).toBe(69134)
    expect(parseSmartInput('Jilid Hardcover 2 buku', { ...catalog, services: [{ ...custom, active: false }] }).type).toBe('clarify')
  })
  it('mengenali kandidat dari nama master pengguna dengan kategori bebas', () => {
    const service = { ...services.find(s => s.id === 'bind')!, id: 'qa-only', name: 'Jilid QA', category: 'Lainnya' }
    const parsed = parseSmartInput('Jilid dua', { ...catalog, services: [service] })
    expect(parsed.type).toBe('items')
    if (parsed.type === 'items') expect(proposalToItem(parsed.items[0]!, { ...catalog, services: [service] }).quantity).toBe('2')
    const ambiguous = parseSmartInput('Jilid dua', { ...catalog, services: [service, { ...service, id: 'second', name: 'Jilid Lain' }] })
    if (ambiguous.type === 'items') expect(ambiguous.items[0]?.serviceId).toBe('')
  })
  it('nama pelanggan dan catatan tidak dinormalisasi sebagai jumlah/sinonim', () => {
    expect(parseSmartInput('Atas nama Bu Dua Puluh', catalog)).toEqual({ type: 'customer', value: 'Bu Dua Puluh' })
    expect(parseSmartInput('Catatan FC untuk Rina', catalog)).toEqual({ type: 'notes', value: 'FC untuk Rina' })
  })
  it('perintah tidak menyimpan transaksi dan tidak menebak metode pembayaran', () => {
    expect(parseSmartInput('simpan', catalog)).toEqual({ type: 'checkout' })
    expect(parseSmartInput('simpan draft', catalog)).toEqual({ type: 'draft' })
    expect(parseSmartInput('DP dua puluh ribu', catalog)).toEqual({ type: 'payment', value: '20000' })
    expect(parseSmartInput('bayar 20rb transfer', catalog)).toEqual({ type: 'payment', value: '20000', method: 'Transfer' })
    expect(parseSmartInput('diskon 10 persen', catalog)).toEqual({ type: 'discount', value: '10', kind: 'percent' })
    expect(parseSmartInput('hapus item 2', catalog)).toEqual({ type: 'delete', index: 1 })
    expect(parseSmartInput('undo', catalog)).toEqual({ type: 'undo' })
  })
  it('kode layanan, angka ambigu dan instruksi yang tersisa tidak diabaikan', () => {
    expect(proposal('JLD-SP 2 buku').serviceId).toBe('bind')
    expect(proposal('JLD-SP 2 buku').quantity).toBe('2')
    expect(parseSmartInput('fotokopi A4 satu dua lembar satu sisi', catalog).type).toBe('clarify')
    expect(parseSmartInput('fotokopi A4 5 lembar satu sisi dan bayar 1000', catalog).type).toBe('clarify')
    expect(() => proposalToItem(proposal('fotokopi A4 5 lembar satu sisi tambah pensil 3'), catalog)).toThrow()
    expect(parseSmartInput('ubah item 1 tarif dua sisi 888', catalog)).toEqual({ type: 'correct', index: 0, patch: { manualDouble: '888' } })
    expect(parseSmartInput('ubah item 1 tarif satu sisi otomatis', catalog)).toEqual({ type: 'correct', index: 0, patch: { manualSingle: '' } })
  })
})
