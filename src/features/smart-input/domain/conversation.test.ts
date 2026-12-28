import { describe,it,expect } from 'vitest'
import { services,paperSizes } from '../../../repositories/mock/data'
import { fresh,itemCalculation } from '../../../domain/invoiceCalculation'
import { parseConversation } from './conversation'
import { parseSmartInput } from './parser'
import { proposalToItem } from './adapter'
import { readSmartSession } from './session'
const catalog={services,paperSizes}
const one={...fresh('copy','A4'),mode:'sheets' as const,quantity:'50',doubleQuantity:'0'}
describe('Conversation context v2',()=>{
  it.each(['hapus fc-a4','Hapus Fotocopy A4','hapus item FC-A4','batalkan layanan fc-a4'])('hapus dengan nama/kode tidak menjadi usulan baru: %s',raw=>{
    const local={...catalog,services:[{...services[0]!,id:one.serviceId,code:'FC-A4',name:'Fotocopy A4'}]}
    const before=structuredClone({items:[one],catalog:local})
    expect(parseConversation(raw,local,[one])).toEqual({type:'delete',index:0})
    expect({items:[one],catalog:local}).toEqual(before)
    expect(parseSmartInput(raw,local).type).toBe('clarify')
  })
  it('kode eksplisit mengabaikan fokus lain dan master nonaktif tetap dikenali',()=>{
    const local={...catalog,services:[{...services[0]!,id:'a4',code:'FC-A4',name:'Fotokopi A4',active:false},{...services[0]!,id:'f4',code:'FC-F4',name:'Fotokopi F4'}]}
    const items=[{...one,serviceId:'a4'},{...one,id:'focused',serviceId:'f4'}]
    expect(parseConversation('hapus FC-A4',local,items,'focused')).toEqual({type:'delete',index:0})
  })
  it('beberapa item layanan sama harus dipilih tanpa menghapus semuanya',()=>{
    const local={...catalog,services:[{...services[0]!,id:one.serviceId,code:'FC-A4',name:'Fotokopi A4'}]}
    const result=parseConversation('hapus fc-a4',local,[one,{...one,id:'second'}],one.id)
    expect(result.type).toBe('choose')
    if(result.type==='choose')expect(result.choices.map(c=>c.action)).toEqual([{type:'delete',index:0},{type:'delete',index:1}])
  })
  it.each(['hapus FC-TIDAKADA','hapus','hapus fc-a4 dan print a4','hapus semua layanan'])('hapus ambigu tidak menjadi layanan baru: %s',raw=>{
    expect(parseConversation(raw,catalog,[one]).type).toBe('clarify')
  })
  it.each(['fotokpi','fotkopi','potocopy','photocopy','fc','potokopi'])('alias %s mengikuti katalog dan angka tepat',word=>{const p=parseSmartInput(`${word} A4 satu sisi 50 lembar`,catalog);expect(p.type).toBe('items');if(p.type==='items')expect(itemCalculation(proposalToItem(p.items[0]!,catalog),services)?.quantity).toBe(50)})
  it('singkatan ukuran meminta konfirmasi, tidak mengubah item sebelumnya',()=>{const before=structuredClone(one);const r=parseConversation('F4 25 lembar',catalog,[one]);expect(r.type).toBe('items');if(r.type==='items'){expect(r.items[0]?.paperSize).toBe('F4');expect(r.items[0]?.single).toBe('25');expect(r.items[0]?.issue).toBeTruthy()}expect(one).toEqual(before)})
  it('singkatan setelah halaman/rangkap dua sisi tetap mengikuti sisi, bukan nilai input lembar yang tersembunyi',()=>{const r=parseConversation('F4 25 lembar',catalog,[{...one,mode:'pages',pages:'7',copies:'3',sidedness:'duplex'}]);expect(r.type).toBe('items');if(r.type==='items'){expect(r.items[0]).toMatchObject({mode:'sheets',side:'duplex',single:'0',double:'25'});const item=proposalToItem({...r.items[0]!,issue:undefined},catalog);expect(itemCalculation(item,services)?.snapshot.doubleSidedSheets).toBe(25)}})
  it('tambah jumlah wajib dipilih tambah item atau tambah kuantitas',()=>{const r=parseConversation('Tambah 10 lembar',catalog,[one]);expect(r.type).toBe('choose');if(r.type==='choose'){expect(r.choices).toHaveLength(2);expect(r.choices[0]?.action).toMatchObject({type:'correct',patch:{single:'60'}});expect(r.choices[1]?.action.type).toBe('items')}})
  it('yang tadi ambigu bila ada beberapa item',()=>{expect(parseConversation('Yang tadi jadi 50',catalog,[one,{...one,id:'second'}]).type).toBe('choose')})
  it('konteks hanya menunjuk ID eksplisit yang masih ada',()=>{expect(parseConversation('Yang tadi jadi 50',catalog,[one,{...one,id:'second'}],'second')).toMatchObject({type:'correct',index:1});expect(parseConversation('Yang tadi jadi 50',catalog,[],'old-transaction')).toMatchObject({type:'clarify'})})
  it.each(['Ganti F4','Bukan A4 tapi F4'])('ubah ukuran %s',text=>expect(parseConversation(text,catalog,[one])).toMatchObject({type:'correct',patch:{paperSize:'F4'}}))
  it('sama seperti tadi masih meminta konfirmasi',()=>{const r=parseConversation('Sama seperti tadi',catalog,[one]);expect(r.type).toBe('items');if(r.type==='items')expect(r.items[0]?.issue).toBeTruthy()})
  it('hapus dua sisi hanya bila referensinya tunggal',()=>{const duplex={...one,id:'two',quantity:'0',doubleQuantity:'9'};expect(parseConversation('Yang dua sisi hapus',catalog,[one,duplex])).toEqual({type:'delete',index:1});expect(parseConversation('Yang dua sisi hapus',catalog,[duplex,{...duplex,id:'three'}]).type).toBe('choose')})
  it('harga satu sisi tidak mengubah tarif dua sisi',()=>expect(parseConversation('Harga satu sisinya 250',catalog,[one])).toEqual({type:'correct',index:0,patch:{manualSingle:'250'}}))
  it.each(['jadi berapa semuanya?','berapa totalnya'])('total %s tidak menyimpan nota',text=>expect(parseConversation(text,catalog,[one]).type).toBe('total'))
  it('lanjutkan nota tidak mencari nota pelanggan lain secara otomatis',()=>expect(parseConversation('lanjutkan nota tadi',catalog,[]).type).toBe('resume'))
  it('diskon dan DP angka kata tetap menggunakan parser yang sama',()=>{expect(parseConversation('diskon lima ribu',catalog,[one])).toEqual({type:'discount',value:'5000',kind:'amount'});expect(parseConversation('DP dua puluh ribu',catalog,[one])).toEqual({type:'payment',value:'20000'})})
  it('fuzzy layanan custom meminta pemeriksaan, tidak mengganti angka',()=>{const c={...catalog,services:[{...services[3]!,id:'custom-cover',name:'Coverkin buku',code:'COV'}]};const r=parseSmartInput('Coverkn dua buku',c);expect(r.type).toBe('items');if(r.type==='items'){expect(r.items[0]?.serviceId).toBe('custom-cover');expect(r.items[0]?.quantity).toBe('2');expect(r.items[0]?.issue).toBeTruthy()}})
  it('nama mirip ganda tidak dipilih secara diam-diam',()=>{const c={...catalog,services:[{...services[3]!,id:'a',name:'Coverkin'},{...services[3]!,id:'b',name:'Coverkan'}]};const r=parseSmartInput('Coverkn dua buku',c);expect(r.type).toBe('items');if(r.type==='items'){expect(r.items[0]?.serviceId).toBe('');expect(r.items[0]?.candidates).toHaveLength(2)}})
  it.each(['harga satu sisinya 25O','tambah 1O lembar','F4 2S lembar'])('angka meragukan tidak ditebak: %s',text=>{const r=parseConversation(text,catalog,[one]);expect(r.type).toBe('clarify')})
  it('metadata chat invalid tidak merusak item finansial',()=>{expect(readSmartSession({version:99,entries:[]})).toEqual({version:1,entries:[]});expect(readSmartSession({version:1,entries:[{id:1}]})).toEqual({version:1,entries:[]})})
})
