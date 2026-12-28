import type {Transaction} from './models'
export function transactionSavedMessage(previous:Transaction|undefined,next:Transaction){
 if(next.draft)return 'Draft nota berhasil disimpan.'
 if(!previous||previous.draft)return 'Nota berhasil disimpan.'
 if(next.payments.some(p=>p.cancelled&&!previous.payments.find(old=>old.id===p.id)?.cancelled))return 'Pembayaran berhasil dibatalkan.'
 if(next.payments.some(p=>!previous.payments.some(old=>old.id===p.id)))return 'Nota dan pembayaran berhasil disimpan.'
 if(previous.status!==next.status)return 'Status pesanan berhasil diperbarui.'
 if(previous.pinned!==next.pinned)return next.pinned?'Nota berhasil disematkan.':'Sematan nota dilepas.'
 return 'Perubahan nota berhasil disimpan.'
}
