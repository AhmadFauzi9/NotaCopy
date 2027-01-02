import { describe, expect, it } from 'vitest'
import { services, paperSizes } from '../../../repositories/mock/data'
import { itemCalculation } from '../../../domain/invoiceCalculation'
import { parseItem, parseSmartInput } from './parser'
import { parseConversation } from './conversation'
import { answerFollowUp, nextFollowUp, unknownServiceProposal } from './followUp'
import { proposalToItem } from './adapter'
import { resetInvalidNumericProposal } from './numericInput'

const catalog={services,paperSizes}
const valid=()=>parseItem('FC A4 10 lembar satu sisi',catalog)
const item=()=>({...proposalToItem(valid(),catalog),id:'test-item'})

describe('Pesan ambigu dan angka salah tidak menghasilkan angka parsial',()=>{
  it.each(['1O','25O','2S','1e3','-5','- 5','−5','+5','1,5','1.5','1.000.5','999999999999999999999'])('menolak jumlah %s pada pesan awal, jawaban dan koreksi',value=>{
    const before=structuredClone(catalog)
    const message=`FC A4 ${value} lembar satu sisi`
    expect(parseSmartInput(message,catalog).type).toBe('clarify')
    expect(parseConversation(`ubah item 1 ${value} lembar satu sisi`,catalog,[item()]).type).toBe('clarify')
    expect(parseConversation(`yang tadi jadi ${value}`,catalog,[item()]).type).toBe('clarify')
    const incomplete=parseItem('FC A4',catalog)
    expect(answerFollowUp(incomplete,`${value} lembar`,catalog)).toBeNull()
    const parsed=parseItem(message,catalog)
    expect(parsed.quantity).toBe('')
    expect(()=>proposalToItem(parsed,catalog)).toThrow()
    expect(unknownServiceProposal(`Jasa baru ${value} buah`,catalog)).toBeNull()
    expect(catalog).toEqual(before)
  })
  it.each(['1O','-500','−500','1e3','1.000.5'])('menolak nominal %s pada pembayaran/tarif/diskon',value=>{
    for(const text of [`bayar ${value} tunai`,`diskon ${value}`,`ubah item 1 tarif satu sisi ${value}`])expect(parseConversation(text,catalog,[item()]).type).toBe('clarify')
  })
  it.each(['bayar 20000 tunai transfer','bayar 20000 transfer salah','bayar 20000 30000','bayar 20000 hapus item 1'])('tidak mengabaikan konflik atau sisa instruksi %s',text=>expect(parseSmartInput(text,catalog).type).toBe('clarify'))
  it.each(['1O','-5'])('usulan lama %s tidak dapat diloloskan lewat konfirmasi umum',value=>{
    const legacy={...valid(),source:`FC A4 ${value} lembar satu sisi`,issue:'Ada bagian pesan yang belum dikenali.'}
    expect(nextFollowUp(legacy,catalog)?.slot).toBe('review')
    expect(answerFollowUp(legacy,'Isian sudah benar',catalog)).toBeNull()
    const reset=resetInvalidNumericProposal(legacy,catalog)
    expect(reset).toMatchObject({quantity:'',single:'',double:'',side:''})
    expect(()=>proposalToItem({...reset,issue:undefined},catalog)).toThrow()
  })
  it('mempertahankan A4 dan50 sambil menanyakan layanan dan sisi',()=>{
    const result=parseConversation('a4 50 lembar',catalog,[])
    expect(result.type).toBe('items')
    if(result.type!=='items')throw Error('missing proposal')
    let proposal=result.items[0]!
    expect(proposal).toMatchObject({serviceId:'',paperSize:'A4',quantity:'50'})
    expect(nextFollowUp(proposal,catalog)?.slot).toBe('service')
    expect(()=>proposalToItem(proposal,catalog)).toThrow()
    proposal=answerFollowUp(proposal,services.find(s=>s.id==='copy')!.name,catalog)!
    expect(proposal).toMatchObject({serviceId:'copy',paperSize:'A4',quantity:'50'})
    expect(nextFollowUp(proposal,catalog)?.slot).toBe('side')
    proposal=answerFollowUp(proposal,'Dua sisi',catalog)!
    expect(itemCalculation(proposalToItem(proposal,catalog),services)?.quantity).toBe(50)
  })
  it('mengikuti konteks tunggal hanya dengan pemeriksaan dan memilih jika beberapa item',()=>{
    const one=item(),result=parseConversation('a4 50 lembar',catalog,[one])
    expect(result.type).toBe('items')
    if(result.type==='items')expect(()=>proposalToItem(result.items[0]!,catalog)).toThrow()
    expect(parseConversation('a4 50 lembar',catalog,[one,{...one,id:'second'}]).type).toBe('choose')
  })
  it('mengenali typo alias fotocpy tanpa menebak sisi',()=>{
    const result=parseSmartInput('fotocpy a4 50 lembar',catalog)
    expect(result.type).toBe('items')
    if(result.type==='items'){expect(result.items[0]).toMatchObject({serviceId:'copy',quantity:'50',side:''});expect(nextFollowUp(result.items[0]!,catalog)?.slot).toBe('side')}
  })
  it('koreksi dengan bagian tidak dikenal tidak membuang peringatannya',()=>{
    expect(parseConversation('ubah item 1 50 lembar satu sisi tambah pensil 3',catalog,[item()]).type).toBe('clarify')
  })
  it.each(['ubah item 1 tarif satu sisi 1000 500','ubah item 1 tarif satu sisi 1000 dan satu sisi 500','ubah item 1 tarif satu sisi 1000 hapus item 2'])('koreksi tarif tidak membuang sisa instruksi: %s',text=>expect(parseConversation(text,catalog,[item()]).type).toBe('clarify'))
  it('tarif satu/dua sisi yang eksplisit tetap dapat dikoreksi bersamaan',()=>expect(parseSmartInput('ubah item 1 tarif satu sisi 300 dan dua sisi 500',catalog)).toEqual({type:'correct',index:0,patch:{manualSingle:'300',manualDouble:'500'}}))
  it.each(['bayar Rp20.000 transfer','bayar 20rb transfer','bayar dua puluh ribu transfer'])('nominal sah tetap20000: %s',text=>expect(parseSmartInput(text,catalog)).toEqual({type:'payment',value:'20000',method:'Transfer'}))
  it('nama/catatan/kode/ukuran yang sah tidak dianggap angka salah',()=>{
    expect(parseConversation('atas nama Toko A4-10',catalog,[])).toEqual({type:'customer',value:'Toko A4-10'})
    expect(parseConversation('catatan kode 1O dan -5',catalog,[])).toEqual({type:'notes',value:'kode 1O dan -5'})
    const local={...catalog,services:[{...services[0]!,id:'custom',name:'Cetak A4-80',code:'CT-80'}]}
    expect(parseSmartInput('CT-80 50 lembar satu sisi',local).type).toBe('items')
  })
})
