import type { AppSettings } from './models'

export const defaultSettings: AppSettings = {
  businessProfile: { name: '', address: '', whatsapp: '' },
  preferences: { invoiceResetMethod: 'continuous', invoicePrefix: 'NC', appearance: 'Terang', printerPreference: 'Dialog cetak Windows' },
  receiptTemplate: { paperFormat: 'Thermal 80 mm', customWidthMm: 210, customHeightMm: 330, margins: { top: 4, right: 4, bottom: 4, left: 4 }, header: 'Terima kasih sudah berkunjung', footer: 'Simpan nota ini untuk pengambilan pesanan.', showCustomer: true, showNote: true },
}

export const demoSettings: AppSettings = { ...structuredClone(defaultSettings), businessProfile: { name: 'Salinan Kita', address: 'Jl. Melati No. 12, Yogyakarta', whatsapp: '08xx-xxxx-1234' } }
