import {describe,it,expect} from 'vitest'
import {services,paperSizes} from '../../../repositories/mock/data'
import {fresh,itemCalculation} from '../../../domain/invoiceCalculation'
import {confirmFreeItem,hasReadyService,needsFreeConfirmation} from '../../../domain/pricingReadiness'
import {parseItem,parseSmartInput} from './parser'
import {answerFollowUp,nextFollowUp,unknownServiceProposal} from './followUp'
import {proposalForItem,proposalToItem} from './adapter'
import type {ItemProposal} from './types'
import {readSmartSession} from './session'
const catalog={services,paperSizes}
const proposal=(text:string)=>{const intent=parseSmartInput(text,catalog);if(intent.type!=='items')throw Error('Fixture');return intent.items[0]!}
describe('Conversation-first v2.1',()=>{
 it('kode A4 dipilih tepat di antara layanan fotokopi F4 dan A4',()=>{
  const copy=services.find(s=>s.kind==='copy')!
  const local={paperSizes,services:[{...copy,id:'f4',name:'Potocopy F4',code:'FC-F4'},{...copy,id:'a4',name:'Fotocopy A4',code:'FC-A4'}]}
  let p=parseItem('Fc a4 50 lembar',local)
  expect(p).toMatchObject({serviceId:'a4',paperSize:'A4',quantity:'50'})
  expect(p.issue).toBeUndefined()
  expect(nextFollowUp(p,local)?.slot).toBe('side')
  p=answerFollowUp(p,'3 halaman 2 sisi',local)!
  expect(p).toMatchObject({pages:'3',side:'duplex',unconfirmedCopies:'50'})
  p=answerFollowUp(p,'Ya, 50 rangkap',local)!
  expect(nextFollowUp(p,local)).toBeNull()
  expect(itemCalculation(proposalToItem(p,local),local.services)?.quantity).toBe(100)
  const ambiguous={...parseItem('fotokopi 50 lembar',local),issue:undefined}
  expect(answerFollowUp(ambiguous,'Sudah saya bilang fc-a4',local)).toMatchObject({serviceId:'a4',paperSize:'A4',quantity:'50'})
 })
 it('mode halaman tidak menawarkan pengaturan halaman yang sudah dipilih',()=>{
  let p=answerFollowUp(proposal('FC A4 50 lembar'),'Halaman dan rangkap',catalog)!
  p=answerFollowUp(p,'3',catalog)!
  expect(nextFollowUp(p,catalog)?.slot).toBe('confirmCopies')
  p=answerFollowUp(p,'Ya, 50 rangkap',catalog)!
  expect(nextFollowUp(p,catalog)?.replies).toEqual(['Satu sisi','Dua sisi'])
 })
 it.each(['3 halaman 2 sisi','tiga halaman dua sisi','3 hal bolak-balik'])('menggabungkan %s dan mengonfirmasi lembar lama sebelum dijadikan rangkap',raw=>{
  let p=answerFollowUp(proposal('FC F4'),'50',catalog)!
  p=answerFollowUp(p,raw,catalog)!
  expect(p).toMatchObject({mode:'pages',pages:'3',side:'duplex',copies:'',unconfirmedCopies:'50',paperSize:'F4'})
  expect(nextFollowUp(p,catalog)?.slot).toBe('confirmCopies')
  expect(nextFollowUp(p,catalog)?.replies).toEqual(['Ya, 50 rangkap','Ubah jumlah'])
  expect(()=>proposalToItem(p,catalog)).toThrow('Konfirmasi jumlah rangkap')
  p=answerFollowUp(p,'Ya, 50 rangkap',catalog)!
  expect(nextFollowUp(p,catalog)).toBeNull()
  expect(itemCalculation(proposalToItem(p,catalog),services)?.snapshot).toMatchObject({singleSidedSheets:50,doubleSidedSheets:50,quantity:100})
 })
 it('boleh mengganti rangkap usulan tanpa menganggap lembar lama sebagai rangkap',()=>{
  let p=answerFollowUp(proposal('FC F4 50 lembar'),'3 halaman dua sisi',catalog)!
  p=answerFollowUp(p,'Ubah jumlah',catalog)!
  expect(p.copies).toBe('');expect(nextFollowUp(p,catalog)?.slot).toBe('copies')
  p=answerFollowUp(p,'20 rangkap',catalog)!
  expect(p.copies).toBe('20');expect(nextFollowUp(p,catalog)).toBeNull()
 })
 it('mempertahankan konfirmasi yang belum dijawab saat sesi dibaca kembali',()=>{
  const p=answerFollowUp(proposal('FC F4 50 lembar'),'3 halaman dua sisi',catalog)!
  const session=readSmartSession(JSON.parse(JSON.stringify({version:1,entries:[{id:'qa',from:'app',text:'',form:{state:'pending',presentation:'conversation',proposal:p}}]})))
  expect(nextFollowUp(session.entries[0]!.form!.proposal,catalog)?.slot).toBe('confirmCopies')
  expect(session.entries[0]!.form!.proposal.copies).toBe('')
 })
 it('menerima semua parameter sekaligus walau sedang menunggu jumlah',()=>{
  const p=answerFollowUp(proposal('FC A4'),'F4 3 hal 20 rangkap 2 sisi',catalog)!
  expect(p).toMatchObject({paperSize:'F4',mode:'pages',pages:'3',copies:'20',side:'duplex'})
  expect(nextFollowUp(p,catalog)).toBeNull()
  const item=proposalToItem(p,catalog)
  const manual={...fresh(item.serviceId,'F4'),mode:'pages' as const,pages:'3',copies:'20',sidedness:'duplex' as const}
  expect(itemCalculation(item,services)).toEqual(itemCalculation(manual,services))
 })
 it('mempertahankan halaman dan rangkap saat jawaban mengoreksi sisi dan ukuran',()=>{
  let p=proposal('FC A4 3 halaman 20 rangkap');p=answerFollowUp(p,'ganti F4 dua sisi',catalog)!
  expect(p).toMatchObject({pages:'3',copies:'20',mode:'pages',paperSize:'F4',side:'duplex'})
  expect(nextFollowUp(p,catalog)).toBeNull()
 })
 it('koreksi jumlah dan sisi saat menunggu sisi tidak membuang informasi baru',()=>{
  const p=answerFollowUp(proposal('FC F4 50 lembar'),'ubah 25 lembar dua sisi',catalog)!
  expect(p).toMatchObject({mode:'sheets',quantity:'25',single:'0',double:'25',side:'duplex'})
  expect(nextFollowUp(p,catalog)).toBeNull()
 })
 it('rangkap eksplisit tidak perlu ditanya lagi dan override tetap independen',()=>{
  const p=answerFollowUp({...proposal('FC F4 50 lembar'),manualSingle:'777',manualDouble:'888'},'3 halaman 7 rangkap bolak balik',catalog)!
  expect(p.unconfirmedCopies).toBeUndefined();expect(nextFollowUp(p,catalog)).toBeNull()
  expect(itemCalculation(proposalToItem(p,catalog),services)?.total).toBe(7*(777+888))
 })
 it('jawaban baru dapat melengkapi halaman ketika sedang menunggu rangkap',()=>{
  let p=proposal('FC F4 3 halaman dua sisi')
  expect(nextFollowUp(p,catalog)?.slot).toBe('copies')
  p=answerFollowUp(p,'ubah 5 hal 10 rangkap satu sisi',catalog)!
  expect(p).toMatchObject({pages:'5',copies:'10',side:'single'})
  expect(nextFollowUp(p,catalog)).toBeNull()
 })
 it('tidak menafsirkan angka rusak atau informasi bertentangan sebagai jawaban baru',()=>{
  const p=proposal('FC F4 50 lembar')
  for(const text of ['-3 halaman 2 sisi','1.5 halaman dua sisi','3 hal 5 hal dua sisi','A4 F4 dua sisi','ya 100 rangkap'])expect(answerFollowUp(p,text,catalog)).toBeNull()
  expect(p.mode).toBe('sheets')
 })
 it('gabungan eksplisit menyimpan kedua jumlah dan tidak menebak rangkap dari salah satunya',()=>{
  let p=answerFollowUp(proposal('FC F4'),'satu sisi 3 lembar dan dua sisi 5 lembar',catalog)!
  expect(p).toMatchObject({single:'3',double:'5',side:'mixed'})
  p=answerFollowUp({...p,issue:'Periksa'},'3 halaman dua sisi',catalog)!
  expect(p.unconfirmedCopies).toBeUndefined();expect(p.copies).toBe('')
 })
 it('menanyakan jumlah lalu sisi; jawaban teks memakai input dan engine yang sama',()=>{
  let p=proposal('Fotocopy F4')
  expect(nextFollowUp(p,catalog)?.slot).toBe('quantity')
  p=answerFollowUp(p,'lima puluh',catalog)!
  expect(p.quantity).toBe('50');expect(nextFollowUp(p,catalog)?.slot).toBe('side')
  p=answerFollowUp(p,'Satu sisi',catalog)!
  expect(nextFollowUp(p,catalog)).toBeNull()
  const item=proposalToItem(p,catalog),manual={...fresh(item.serviceId,'F4'),mode:'sheets' as const,quantity:'50'}
  expect(itemCalculation(item,services)).toEqual(itemCalculation(manual,services))
 })
 it('input lengkap tidak ditanya ulang',()=>expect(nextFollowUp(proposal('FC A4 satu sisi 50 lembar'),catalog)).toBeNull())
 it('nama layanan sama dibedakan kode, tidak memilih diam-diam',()=>{
  const c={services:[{...services[0]!,name:'Fotokopi',id:'one',code:'FC1'},{...services[0]!,name:'Fotokopi',id:'two',code:'FC2'}],paperSizes}
  const p={...proposal('Fotokopi F4'),serviceId:'',candidates:['one','two']}
  expect(nextFollowUp(p,c)?.replies).toEqual(['Fotokopi FC1','Fotokopi FC2'])
  expect(answerFollowUp(p,'Fotokopi',c)).toBeNull()
  expect(answerFollowUp(p,'Fotokopi FC2',c)?.serviceId).toBe('two')
 })
 it('angka negatif/pecahan/huruf tidak ditebak',()=>{const p=proposal('FC F4');for(const text of ['-1','1.5','5O','nol','50 100'])expect(answerFollowUp(p,text,catalog)).toBeNull()})
 it('layanan ambigu memberi pilihan master aktif',()=>{const p=proposal('Fotokopi A4');p.serviceId='';p.candidates=['copy','print-color'];const q=nextFollowUp(p,catalog);expect(q?.slot).toBe('service');expect(q?.replies).toEqual(catalog.services.filter(s=>s.active&&p.candidates.includes(s.id)).map(s=>s.name))})
 it('gabungan menanyakan kedua jumlah dan menyimpan nol secara eksplisit',()=>{
  let p=answerFollowUp(proposal('FC F4 50 lembar'),'Gabungan',catalog)!
  expect(nextFollowUp(p,catalog)?.slot).toBe('single')
  p=answerFollowUp(p,'3',catalog)!;p=answerFollowUp(p,'2',catalog)!
  expect(itemCalculation(proposalToItem(p,catalog),services)?.snapshot).toMatchObject({singleSidedSheets:3,doubleSidedSheets:2})
 })
 it('halaman ganjil/rangkap tetap dari engine',()=>{const p=proposal('FC F4 3 halaman 136 rangkap bolak balik');expect(nextFollowUp(p,catalog)).toBeNull();expect(itemCalculation(proposalToItem(p,catalog),services)?.snapshot).toMatchObject({singleSidedSheets:136,doubleSidedSheets:136,quantity:272})})
 it('tarif nol harus ditanya dan dikonfirmasi, bukan otomatis menjadi gratis',()=>{
  const zero={...services[0]!,price:0,duplexPrice:0,tiers:[],paperPricing:{},volumePricingEnabled:false}
  const c={services:[zero],paperSizes}
  let p=proposalForItem({...fresh(zero.id),mode:'sheets',quantity:'5'})
  expect(nextFollowUp(p,c)?.slot).toBe('priceSingle')
  p=answerFollowUp(p,'0',c)!
  expect(nextFollowUp(p,c)?.slot).toBe('free')
  p=answerFollowUp(p,'Ya, gratis',c)!
  expect(nextFollowUp(p,c)).toBeNull()
  expect(needsFreeConfirmation(proposalToItem(p,c),[zero])).toBe(false)
 })
 it('layanan baru bertarif eksplisit tetap perlu pilihan simpan/sekali',()=>{
  let p=unknownServiceProposal('Layanan Fantasi 3 buah',catalog)!
  expect(p).toBeTruthy();expect(nextFollowUp(p,catalog)?.slot).toBe('priceUnit')
  p=answerFollowUp(p,'lima ribu',catalog)!
  expect(nextFollowUp(p,catalog)?.slot).toBe('customChoice')
  p=answerFollowUp(p,'Gunakan sekali saja',catalog)!
  expect(nextFollowUp(p,catalog)).toBeNull()
  expect(itemCalculation(proposalToItem(p,catalog),services)?.total).toBe(15000)
  expect(catalog.services.some(s=>s.id===p.serviceId)).toBe(false)
 })
 it('override tarif dua sisi tidak memengaruhi satu sisi',()=>{
  const zero={...services[0]!,price:0,duplexPrice:0,tiers:[],paperPricing:{},volumePricingEnabled:false},c={services:[zero],paperSizes}
  let p:ItemProposal={...proposalForItem({...fresh(zero.id),mode:'sheets',quantity:'3',doubleQuantity:'2'}),manualSingle:'777'}
  expect(nextFollowUp(p,c)?.slot).toBe('priceDouble');p=answerFollowUp(p,'888',c)!
  expect(itemCalculation(proposalToItem(p,c),[zero])?.total).toBe(4107)
 })
 it('konfirmasi gratis terikat item/ukuran/sisi; diskon penuh bukan tarif nol',()=>{
  const zero={...services[0]!,price:0,duplexPrice:0,tiers:[],paperPricing:{},volumePricingEnabled:false},item=confirmFreeItem(fresh(zero.id),[zero])
  expect(needsFreeConfirmation(item,[zero])).toBe(false)
  expect(needsFreeConfirmation({...item,paperSize:'F4'},[zero])).toBe(true)
  expect(needsFreeConfirmation({...fresh('copy'),discount:'100',discountType:'percent'},services)).toBe(false)
  expect(hasReadyService([zero],paperSizes)).toBe(false)
 })
})
