import type { Service, Transaction } from '../../domain/models'
export const profile = { name: 'Salinan Kita', address: 'Jl. Melati No. 12, Yogyakarta', whatsapp: '08xx-xxxx-1234' }
export const receiptTemplate = { paper: '80 mm', header: 'Terima kasih sudah berkunjung', footer: 'Simpan nota ini untuk pengambilan pesanan.', margin: 8 }
export const paperSizes = ['A3', 'A4', 'A5', 'F4', 'Legal', 'Letter', 'Custom'].map((name, index) => ({ id: name.toLowerCase(), name, active: true, favorite: index < 3, default: name === 'A4' }))
export const favoriteServiceIds = ['copy', 'print', 'color', 'bind']
const legacyDemoServices: Service[] = [
  { id: 'copy', code: 'FC-A4', name: 'Fotokopi A4', category: 'Fotokopi', unit: 'lembar', kind: 'copy', price: 300, duplexPrice: 500, volumePricingEnabled: true, tiers: [{ minimumQuantity: 1, price: 300, duplexPrice: 500 }, { minimumQuantity: 100, price: 250, duplexPrice: 400 }, { minimumQuantity: 500, price: 200, duplexPrice: 350 }], active: true },
  { id: 'print', code: 'PR-BW-A4', name: 'Print hitam putih A4', category: 'Print hitam putih', unit: 'lembar', kind: 'print', price: 500, duplexPrice: 800, volumePricingEnabled: true, tiers: [{ minimumQuantity: 1, price: 500, duplexPrice: 800 }, { minimumQuantity: 100, price: 450, duplexPrice: 700 }, { minimumQuantity: 500, price: 400, duplexPrice: 600 }], active: true },
  { id: 'color', code: 'PR-C-A4', name: 'Print warna A4', category: 'Print warna', unit: 'lembar', kind: 'print', price: 2500, duplexPrice: 4000, volumePricingEnabled: false, tiers: [], active: true },
  { id: 'bind', code: 'JLD-SP', name: 'Jilid spiral', category: 'Jilid', unit: 'buku', kind: 'unit', price: 12000, volumePricingEnabled: false, tiers: [], active: true },
  { id: 'laminate', code: 'LM-A4', name: 'Laminasi A4', category: 'Laminasi', unit: 'lembar', kind: 'unit', price: 5000, volumePricingEnabled: false, tiers: [], active: true },
  { id: 'scan', code: 'SC-DOC', name: 'Scan dokumen', category: 'Scan', unit: 'halaman', kind: 'unit', price: 1000, volumePricingEnabled: false, tiers: [], active: true },
  { id: 'custom', code: 'CUS-01', name: 'Layanan custom', category: 'Lainnya', unit: 'layanan', kind: 'unit', price: 0, volumePricingEnabled: false, tiers: [], active: true },
]
const paperRates: Record<string, Record<string, { price: number; duplexPrice?: number }>> = {
  copy: { A3: { price: 600, duplexPrice: 900 }, A4: { price: 300, duplexPrice: 500 }, A5: { price: 250, duplexPrice: 400 }, F4: { price: 350, duplexPrice: 550 }, Legal: { price: 400, duplexPrice: 650 }, Letter: { price: 300, duplexPrice: 500 } },
  print: { A3: { price: 1200, duplexPrice: 2000 }, A4: { price: 500, duplexPrice: 800 }, A5: { price: 400, duplexPrice: 650 }, F4: { price: 600, duplexPrice: 950 }, Legal: { price: 700, duplexPrice: 1100 }, Letter: { price: 500, duplexPrice: 800 } },
}
for (const service of legacyDemoServices) if (paperRates[service.id]) service.paperPricing = Object.fromEntries(Object.entries(paperRates[service.id]!).map(([name, rate]) => [name, { ...rate, tiers: service.tiers.map(tier => ({ ...tier, price: Math.round(tier.price * rate.price / service.price), ...(tier.duplexPrice === undefined || rate.duplexPrice === undefined ? {} : { duplexPrice: Math.round(tier.duplexPrice * rate.duplexPrice / (service.duplexPrice ?? tier.duplexPrice)) }) })) }]))
/** Data contoh mengikuti template editor: 1–100 dan 101 ke atas. */
export const services: Service[] = legacyDemoServices.map(service => {
  if (service.id !== 'copy' && service.id !== 'print') return service
  const twoRanges = (tiers: Service['tiers']): Service['tiers'] => tiers.slice(0,2).map((tier,index) => ({ ...tier, minimumQuantity:index===0?1:101, maximumQuantity:index===0?100:null }))
  return { ...service, tiers:twoRanges(service.tiers), paperPricing:Object.fromEntries(Object.entries(service.paperPricing??{}).map(([paper,rate]) => [paper,{ ...rate, tiers:twoRanges(rate.tiers??[]) }])) }
})

/** Kompatibilitas demo lama saja; layanan yang pernah diubah tetap utuh. Tidak menulis storage. */
export function updateUntouchedDemoService(service: Service): Service {
  if (service.id !== 'copy' && service.id !== 'print') return service
  const legacy = legacyDemoServices.find(item => item.id === service.id)
  const current = services.find(item => item.id === service.id)
  return current && JSON.stringify(service) === JSON.stringify(legacy) ? structuredClone(current) : service
}
export function createDemo(now = new Date()): Transaction[] {
  const date = (days: number, hour = 9) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - days, hour, 15).toISOString()
  return [
    { id: 'NC-001028', customer: 'Alya (demo)', date: date(0, 10), items: [{ name: 'Print warna A4', quantity: 20, price: 2500 }, { name: 'Jilid spiral', quantity: 2, price: 12000 }], discount: 4000, status: 'Dalam proses', payments: [{ id: 'P1', amount: 30000, date: date(0, 10), method: 'Tunai' }] },
    { id: 'NC-001027', customer: 'Bima (demo)', date: date(0), items: [{ name: 'Fotokopi A4', quantity: 150, price: 300 }], discount: 0, status: 'Selesai', payments: [] },
    { id: 'NC-001026', customer: 'Citra (demo)', date: date(0, 8), items: [{ name: 'Print hitam putih A4', quantity: 60, price: 500 }], discount: 0, status: 'Sudah diambil', payments: [{ id: 'P2', amount: 30000, date: date(0, 8), method: 'Transfer' }] },
    { id: 'NC-001025', customer: 'Danu (demo)', date: date(1), items: [{ name: 'Laminasi A4', quantity: 10, price: 5000 }], discount: 0, status: 'Menunggu', payments: [{ id: 'P3', amount: 20000, date: date(0), method: 'Tunai' }] },
    { id: 'NC-001024', customer: 'Eka (demo)', date: date(4), items: [{ name: 'Scan dokumen', quantity: 25, price: 1000 }], discount: 0, status: 'Sudah diambil', payments: [{ id: 'P4', amount: 25000, date: date(4), method: 'Tunai' }] },
    { id: 'NC-001023', customer: 'Fajar (demo)', date: date(8), items: [{ name: 'Print warna A4', quantity: 10, price: 2500 }], discount: 0, status: 'Dibatalkan', payments: [{ id: 'P5', amount: 25000, date: date(8), method: 'Tunai', cancelled: true }] },
    ...createBudiDemo(date),
  ]
}

/** Fixture demo saja; tidak pernah dipanggil adapter transaksi native. */
function createBudiDemo(date:(days:number,hour?:number)=>string):Transaction[]{
 return [
  {id:'NC-001029',name:'Fotokopi A4',quantity:100,price:500,amount:0,status:'Dalam proses' as const},
  {id:'NC-001030',name:'Print warna A4',quantity:40,price:2500,amount:25000,status:'Dalam proses' as const},
  {id:'NC-001031',name:'Jilid spiral',quantity:5,price:10000,amount:25000,status:'Selesai' as const},
 ].map((t,index)=>({id:t.id,customerId:'cus-budi-demo',customer:'Budi Santoso (demo)',date:date(0,7+index),items:[{name:t.name,quantity:t.quantity,price:t.price}],discount:0,status:t.status,payments:t.amount?[{id:'budi-payment-'+t.id,amount:t.amount,date:date(0,7+index),method:'Tunai' as const}]:[],history:[{id:'budi-created-'+t.id,type:'dibuat' as const,date:date(0,7+index),description:'Nota demo dibuat'},...(t.amount?[{id:'budi-paid-'+t.id,type:'pembayaran' as const,date:date(0,7+index),description:'Pembayaran demo Rp25.000'}]:[])]}))
}
