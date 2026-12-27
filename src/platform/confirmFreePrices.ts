import type { InvoiceDraftItem } from '../domain/invoiceSession'
import type { Service } from '../domain/models'
import { itemService } from '../domain/invoiceCalculation'
import { confirmFreeItem, needsDuplexRate, needsFreeConfirmation } from '../domain/pricingReadiness'
import { confirmDialog, notifyDialog } from './appDialog'

export async function confirmFreePrices(items: InvoiceDraftItem[], catalog: Service[]) {
  const next: InvoiceDraftItem[]=[]
  for(const item of items){
    if(needsDuplexRate(item,catalog)){await notifyDialog('Tarif dua sisi belum diatur','Isi tarif dua sisi melalui Ubah Harga. Untuk layanan gratis, isi 0 lalu konfirmasikan.');return null}
    if(needsFreeConfirmation(item,catalog)){
      if(!await confirmDialog('Tarif belum diatur', `${itemService(item,catalog)?.name??'Layanan'} ${item.paperSize}: ada tarif Rp0. Pilih Batal untuk mengisi harga, atau konfirmasikan layanan gratis.`, 'Ya, layanan gratis'))return null
      next.push(confirmFreeItem(item,catalog))
    }else next.push(item)
  }
  return next
}
