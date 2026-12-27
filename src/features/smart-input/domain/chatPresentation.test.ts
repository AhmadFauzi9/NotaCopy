import { describe, expect, it } from 'vitest'
import { fresh } from '../../../domain/invoiceCalculation'
import { services, paperSizes } from '../../../repositories/mock/data'
import { emptyProposal } from './parser'
import { catalogSetupMessage, completeServiceMessage, itemSetupMessage, orderedChatEntries } from './chatPresentation'
import type { ChatEntry } from './session'

const zero = { ...services[0]!, price: 0, duplexPrice: 0, paperPricing: {}, tiers: [], volumePricingEnabled: false }
const catalog = { services: [zero], paperSizes }
describe('Petunjuk tarif dan urutan chat', () => {
  it('layanan kosong atau nonaktif meminta pengaturan', () => {
    expect(catalogSetupMessage({services: [],paperSizes})).toContain('Belum ada layanan aktif')
    expect(catalogSetupMessage({services: [{...zero,active:false}],paperSizes})).toContain('Belum ada layanan aktif')
  })
  it('tarif ukuran dan grosir memakai master yang sama', () => {
    expect(catalogSetupMessage(catalog)).toContain('Rp0')
    expect(catalogSetupMessage({services:[{...zero,paperPricing:{A4:{price:250,duplexPrice:350}}}],paperSizes})).toBeNull()
    expect(catalogSetupMessage({services:[{...zero,volumePricingEnabled:true,tiers:[{minimumQuantity:1,price:200}]}],paperSizes})).toBeNull()
  })
  it('ukuran tanpa tarif memberi petunjuk walaupun ukuran lain sudah diatur', () => {
    const priced = {...catalog,services:[{...zero,paperPricing:{A4:{price:250,duplexPrice:350}}}]}
    expect(itemSetupMessage(fresh(zero.id,'F4'),priced)).toContain('F4 masih Rp0')
    expect(itemSetupMessage(fresh(zero.id,'A4'),priced)).toBeNull()
  })
  it('override nol eksplisit tetap sah, sisi lain tetap diperiksa', () => {
    const item = {...fresh(zero.id),mode:'sheets' as const,quantity:'3',doubleQuantity:'2',manualSingle:'0'}
    expect(itemSetupMessage(item,catalog)).toContain('Rp0')
    expect(itemSetupMessage({...item,manualDouble:'0'},catalog)).toBeNull()
    expect(itemSetupMessage({...item,doubleQuantity:'0'},catalog)).toBeNull()
  })
  it('diskon penuh tidak dianggap tarif belum diatur', () => {
    expect(itemSetupMessage({...fresh(zero.id),discountType:'percent',discount:'100'},{...catalog,services:[{...zero,price:250}]})).toBeNull()
  })
  it('prompt sesi lama dipindah sebelum seluruh form tanpa mengubah data', () => {
    const entries: ChatEntry[] = [{id:'u',from:'user',text:'fotokopi'},...['a','b'].map(id=>({id,from:'app' as const,text:'',form:{proposal:emptyProposal(),state:'applied' as const}})),{id:'p',from:'app',text:completeServiceMessage}]
    const before=structuredClone(entries)
    expect(orderedChatEntries(entries).map(e=>e.id)).toEqual(['u','p','a','b'])
    expect(entries).toEqual(before)
  })
  it('urutan baru dan pesan pengguna tidak ditukar', () => {
    const entries: ChatEntry[]=[{id:'p',from:'app',text:completeServiceMessage},{id:'a',from:'app',text:'',form:{proposal:emptyProposal(),state:'pending'}},{id:'u',from:'user',text:completeServiceMessage}]
    expect(orderedChatEntries(entries)).toEqual(entries)
  })
})
