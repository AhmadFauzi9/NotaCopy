import { describe, expect, it } from 'vitest'
import { InvoiceSessionStore, type InvoiceSessionRepository } from './InvoiceSessionRepository'
import { isInvoiceSession, type InvoiceSession } from '../domain/invoiceSession'
import { fresh } from '../domain/invoiceCalculation'

const session: InvoiceSession = { version: 1, requestId: 'REQUEST-QA', items: [], customer: '', customerId: '', notes: 'Belum disimpan', deadline: '', paidAmount: '1000', method: 'Tunai', invoiceDiscountType: 'amount', invoiceDiscount: '0', quickPaper: 'A4', checkout: true, dirty: true }
function memory() {
  let value: unknown = null
  const repository: InvoiceSessionRepository = { load: async () => value, save: async next => { value = structuredClone(next) } }
  return { repository, value: () => value }
}

describe('Ruang kerja nota tanpa commit finansial', () => {
  it('nama item opsional bertahan setelah sesi dimuat ulang tanpa mengubah hitungan',async()=>{
    const {repository}=memory()
    const named={...session,items:[{...fresh('copy','A4'),itemName:'KTP pemohon'}]}
    await new InvoiceSessionStore(repository).stage(named)
    const reopened=new InvoiceSessionStore(repository)
    await reopened.load()
    expect(reopened.current).toEqual(named)
    expect(isInvoiceSession({...named,items:[{...named.items[0],itemName:42}]})).toBe(false)
    expect(isInvoiceSession({...named,items:[{...named.items[0],itemName:'a'.repeat(161)}]})).toBe(false)
  })
  it('memulihkan teks kosong dan pembayaran sementara tanpa membuat transaksi', async () => {
    const { repository } = memory()
    await new InvoiceSessionStore(repository).stage(session)
    const reopened = new InvoiceSessionStore(repository)
    await reopened.load()
    expect(reopened.current).toEqual(session)
  })
  it('menyerialkan perubahan agar nilai lama tidak menimpa nilai terbaru', async () => {
    const { repository, value } = memory()
    const store = new InvoiceSessionStore(repository)
    await Promise.all([store.stage(session), store.stage({ ...session, notes: 'Terbaru' })])
    expect(value()).toEqual({ ...session, notes: 'Terbaru' })
  })
  it('meneruskan error penyimpanan dan mengizinkan percobaan berikutnya', async () => {
    const { repository } = memory()
    let fail = true
    const original = repository.save
    repository.save = async value => { if (fail) throw new Error('disk gagal'); await original(value) }
    const store = new InvoiceSessionStore(repository)
    await expect(store.stage(session)).rejects.toThrow('disk gagal')
    fail = false
    await expect(store.stage(session)).resolves.toBeUndefined()
  })
  it('membersihkan sesi setelah pengguna menyetujui meninggalkan halaman', async () => {
    const { repository } = memory()
    const store = new InvoiceSessionStore(repository)
    await store.stage(session)
    await store.clear()
    await store.load()
    expect(store.current).toBeNull()
  })
  it('menolak sesi rusak tanpa menggantinya diam-diam', async () => {
    const store = new InvoiceSessionStore({ load: async () => ({ version: 99 }), save: async () => {} })
    await expect(store.load()).rejects.toThrow('Sesi nota tidak dapat dibaca')
  })
  it('memvalidasi format sesi, tetap menerima input angka yang belum lengkap sebagai teks', () => {
    expect(isInvoiceSession(session)).toBe(true)
    expect(isInvoiceSession({ ...session, items: [{}] })).toBe(false)
    expect(isInvoiceSession({ ...session, paidAmount: 1000 })).toBe(false)
    expect(isInvoiceSession({ ...session, method: 'Tidak dikenal' })).toBe(false)
  })
})
