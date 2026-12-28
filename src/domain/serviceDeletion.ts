import type { Service,Transaction } from './models'
import type { InvoiceSession } from './invoiceSession'

function smartReferences(value:unknown,id:string):boolean {
 if(!value||typeof value!=='object')return false
 const entries=(value as {entries?:unknown}).entries
 if(!Array.isArray(entries))return false
 return entries.some(entry=>{
  const form=entry?.form
  return form?.state==='pending'&&(form.proposal?.serviceId===id||form.proposal?.candidates?.includes(id))
 })
}

/** Jangan putus referensi nota/draft/sesi saat master dihapus. */
export function serviceDeletionBlock(service:Service,transactions:Transaction[],session:InvoiceSession|null):string|null {
 const used=transactions.some(transaction=>transaction.items.some(item=>item.calculation?.serviceId===service.id||(!item.calculation&&item.name===service.name))
  ||transaction.editorContext?.items.some(item=>item.serviceId===service.id)
  ||smartReferences(transaction.editorContext?.smartInput,service.id))
 if(used)return 'Layanan ini sudah digunakan pada nota atau draft. Nonaktifkan layanan agar tidak ditawarkan untuk nota baru; data lama tetap tersedia.'
 if(session?.items.some(item=>item.serviceId===service.id)||smartReferences(session?.smartInput,service.id))return 'Layanan ini masih digunakan dalam sesi Buat Nota. Selesaikan atau buang isian sesi tersebut terlebih dahulu, lalu coba lagi.'
 return null
}
