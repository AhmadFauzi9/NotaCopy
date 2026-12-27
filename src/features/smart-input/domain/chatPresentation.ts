import { hasReadyService } from '../../../domain/pricingReadiness'
import type { ChatEntry } from './session'
import type { SmartCatalog } from './types'
import type { InvoiceDraftItem } from '../../../domain/invoiceSession'
import { itemCalculation, serviceForPaper } from '../../../domain/invoiceCalculation'

export const completeServiceMessage = 'Lengkapi layanan berikut.'

export function servicePaperLabel(name:string,paper:string):string {
 return paper&&!name.toLocaleLowerCase('id-ID').split(/[^\p{L}\d]+/u).includes(paper.toLocaleLowerCase('id-ID'))?`${name} ${paper}`:name
}

/** Perbaikan urutan tampilan sesi lama; entri dan snapshot asli tidak diubah. */
export function orderedChatEntries(entries: ChatEntry[]): ChatEntry[] {
  const ordered: ChatEntry[] = []
  for (const entry of entries) {
    if (entry.from === 'app' && !entry.form && entry.text === completeServiceMessage) {
      let index = ordered.length
      while (index > 0 && ordered[index - 1]?.form) index--
      ordered.splice(index, 0, entry)
    } else ordered.push(entry)
  }
  return ordered
}

export function catalogSetupMessage(catalog: SmartCatalog): string | null {
  const active = catalog.services.filter(s => s.active)
  if (!active.length) return 'Belum ada layanan aktif. Tambahkan layanan dan atur biayanya di Pengaturan > Layanan & harga.'
  const hasPrice = active.some(service => {
    const rates = service.kind === 'unit' && !service.paperPricing ? [service] : catalog.paperSizes.filter(p => p.active).map(p => serviceForPaper(service, p.name))
    return rates.some(rate => rate.price > 0 || (rate.duplexPrice ?? 0) > 0 || rate.volumePricingEnabled && rate.tiers.some(t => t.price > 0 || (t.duplexPrice ?? 0) > 0))
  })
  if(hasPrice&&!hasReadyService(catalog.services,catalog.paperSizes))return 'Atur minimal satu layanan dengan konfigurasi dan tarif yang valid di Pengaturan > Layanan & harga.'
  return hasPrice ? null : 'Tarif layanan masih Rp0. Atur biaya di Pengaturan > Layanan & harga, atau isi tarif manual pada item.'
}

/** Harga nol tetap sah; petunjuk hanya untuk tarif otomatis yang sedang digunakan. */
export function itemSetupMessage(item: InvoiceDraftItem, catalog: SmartCatalog): string | null {
  const result = itemCalculation(item, catalog.services)
  const service = catalog.services.find(s => s.id === item.serviceId)
  if (!result || !service) return null
  const snapshot = result.snapshot
  const zero = service.kind === 'unit'
    ? item.manualUnit === '' && snapshot.unitPrice === 0
    : snapshot.singleSidedSheets > 0 && item.manualSingle === '' && snapshot.unitPrice === 0 || snapshot.doubleSidedSheets > 0 && item.manualDouble === '' && (snapshot.duplexUnitPrice ?? 0) === 0
  return zero ? `Tarif otomatis ${service.name}${item.paperSize ? ' ' + item.paperSize : ''} masih Rp0. Atur biaya di Pengaturan > Layanan & harga, atau pilih Ubah Harga.` : null
}
