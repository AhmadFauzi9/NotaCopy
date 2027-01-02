import type { InvoiceDraftItem } from '../../../domain/invoiceSession'
import type { ItemProposal, SmartCatalog, SmartIntent } from './types'
import { normalizeInput } from './normalizer'
import { isRemovalCommand, parseSmartInput } from './parser'
import { proposalForItem } from './adapter'
import { numericInputIssue } from './numericInput'
import {unitQuantityValue} from './itemSyntax'

export type ConversationAction = SmartIntent | {type:'total'|'resume'}
export type ConversationIntent = ConversationAction | {type:'choose';message:string;choices:{label:string;action:ConversationAction}[]}
export function parseConversation(raw:string,catalog:SmartCatalog,items:InvoiceDraftItem[],focusedId?:string):ConversationIntent {
  // Metadata bebas tetap diproses parser; angka instruksi/koreksi diperiksa sebelum regex parsial.
  if(!/^(?:atas nama|nama pelanggan|pelanggan|catatan|catat)\s+/i.test(raw.trim())){
    const issue=numericInputIssue(raw.replace(/\s+untuk\s+.+$/i,''),catalog)
    if(issue)return{type:'clarify',message:issue}
  }
  const text=normalizeInput(raw).text
  if(/^(jadi berapa semuanya|berapa total(?:nya)?|total(?: nota)?|berapa semuanya)\s*\??$/.test(text))return{type:'total'}
  if(/^lanjutkan nota tadi$/.test(text))return{type:'resume'}
  const last=items.at(-1)
  const label=(item:InvoiceDraftItem,index:number)=>`Item ${index+1}: ${catalog.services.find(s=>s.id===item.serviceId)?.name??'Layanan'} ${item.paperSize}${item.itemName?' - '+item.itemName:''}`
  if(isRemovalCommand(raw)&&! /^(?:hapus|batalkan) item \d+$/.test(text)){
    const reference=text.replace(/^(?:hapus|batalkan)(?: (?:item|layanan))?\s*/,'')
    if(!reference)return{type:'clarify',message:'Item mana yang ingin dihapus? Tulis nomor item atau kode layanan, misalnya hapus FC-A4.'}
    // Cocokkan nama/kode persis pada item nota, termasuk master nonaktif dan item custom.
    // Jangan mengikuti focusedId: kode eksplisit tidak boleh menunjuk item lain.
    const matches=items.filter(item=>{
      const service=item.customService??catalog.services.find(s=>s.id===item.serviceId)
      return service&&[service.code,service.name].some(value=>normalizeInput(value).text===reference)
    })
    if(!matches.length)return{type:'clarify',message:`Tidak ada item "${raw.replace(/^(?:hapus|batalkan)(?: (?:item|layanan))?\s*/i,'').trim()}" di nota ini. Periksa nama/kode atau gunakan nomor item.`}
    if(matches.length===1)return{type:'delete',index:items.indexOf(matches[0]!)}
    return{type:'choose',message:'Ada beberapa item layanan tersebut. Pilih item yang ingin dihapus.',choices:matches.map(item=>({label:label(item,items.indexOf(item)),action:{type:'delete',index:items.indexOf(item)}}))}
  }
  const candidates=focusedId&&items.some(i=>i.id===focusedId)?items.filter(i=>i.id===focusedId):items
  const target=(create:(item:InvoiceDraftItem,index:number)=>ConversationAction,message='Item yang mana?'):ConversationIntent=>{
    if(!candidates.length)return{type:'clarify',message:'Belum ada item. Sebutkan layanan terlebih dahulu.'}
    if(candidates.length===1)return create(candidates[0]!,items.findIndex(i=>i.id===candidates[0]!.id))
    return{type:'choose',message,choices:candidates.map(item=>({label:label(item,items.indexOf(item)),action:create(item,items.indexOf(item))}))}
  }
  const size=catalog.paperSizes.find(p=>p.active&&p.name.toLowerCase()===text.match(/^(?:ganti|ubah(?: ukuran)?|bukan .+ tapi) (.+)$/)?.[1])
  if(size)return target((_,index)=>({type:'correct',index,patch:{paperSize:size.name}}))
  const price=text.match(/^(?:harga|tarif) (1|2) sisi(?:nya)? (\d+|otomatis)$/)
  if(price)return target((_,index)=>({type:'correct',index,patch:price[1]==='1'?{manualSingle:price[2]==='otomatis'?'':price[2]!}:{manualDouble:price[2]==='otomatis'?'':price[2]!}}))
  if(/^yang (?:2 sisi|dua sisi) hapus$/.test(text)){
    const matches=items.filter(i=>i.mode==='pages'?i.sidedness==='duplex':Number(i.doubleQuantity)>0)
    if(!matches.length)return{type:'clarify',message:'Belum ada item dua sisi.'}
    if(matches.length===1)return{type:'delete',index:items.indexOf(matches[0]!)}
    return{type:'choose',message:'Hapus item dua sisi yang mana?',choices:matches.map(item=>({label:label(item,items.indexOf(item)),action:{type:'delete',index:items.indexOf(item)}}))}
  }
  const changed=text.match(/^(?:yang tadi|jumlah(?:nya)?) (?:jadi|menjadi) (\d+)(?: ([\p{L}]+))?$/u)
  const additional=text.match(/^tambah (\d+) lembar$/)
  const quantityPatch=(item:InvoiceDraftItem,value:string):Partial<ItemProposal>|null=>{
    const service=item.customService??catalog.services.find(s=>s.id===item.serviceId)
    if(service?.kind==='unit')return{quantity:value}
    if(item.mode!=='sheets'||(Number(item.quantity)>0&&Number(item.doubleQuantity)>0))return null
    return Number(item.doubleQuantity)>0?{single:'0',double:value,quantity:value}:{single:value,double:'0',quantity:value}
  }
  if(changed)return target((item,index)=>{const service=item.customService??catalog.services.find(s=>s.id===item.serviceId);if(changed[2]&&(service?.kind==='unit'?!unitQuantityValue(`${changed[1]} ${changed[2]}`,service):changed[2]!=='lembar'))return{type:'clarify',message:'Satuan jumlah berbeda dari item yang dipilih. Gunakan satuan item tersebut.'};const patch=quantityPatch(item,changed[1]!);return patch?{type:'correct',index,patch}:{type:'clarify',message:'Untuk halaman/rangkap atau gabungan sisi, buka Edit Item agar jumlah tidak tertukar.'}})
  if(additional){
    if(!items.length)return{type:'clarify',message:'Tambahkan ke layanan yang mana? Sebutkan nama layanan.'}
    const choices:{label:string;action:ConversationAction}[]=[]
    for(const item of candidates){
      const index=items.indexOf(item),old=Number(item.doubleQuantity)>0?Number(item.doubleQuantity):Number(item.quantity)
      const patch=quantityPatch(item,String(old+Number(additional[1])))
      if(patch)choices.push({label:`Tambah jumlah ${label(item,index)}`,action:{type:'correct',index,patch}})
      const proposal=proposalForItem(item),newPatch=quantityPatch(item,additional[1]!)
      if(newPatch)choices.push({label:`Item baru seperti ${label(item,index)}`,action:{type:'items',items:[{...proposal,...newPatch,source:raw,manualSingle:'',manualDouble:'',manualUnit:'',issue:'Periksa item baru sebelum ditambahkan.'}]}})
    }
    return choices.length?{type:'choose',message:'Tambah jumlah item yang ada atau buat item baru?',choices}:{type:'clarify',message:'Sebutkan halaman dan rangkap, atau jumlah untuk masing-masing sisi.'}
  }
  if(/^sama seperti tadi$/.test(text))return target(item=>({type:'items',items:[{...proposalForItem(item),source:raw,issue:'Tambahkan satu item lagi dengan rincian ini?'}]}),'Samakan dengan item yang mana?')
  const shorthand=catalog.paperSizes.find(p=>p.active&&text.startsWith(p.name.toLowerCase()+' '))
  if(shorthand&&last&&/^.+ \d+ lembar$/.test(text))return target(item=>{
    const proposal=proposalForItem(item),count=text.match(/(\d+) lembar$/)![1]!
    const template=item.mode==='pages'?{...item,mode:'sheets' as const,quantity:item.sidedness==='single'?'1':'0',doubleQuantity:item.sidedness==='duplex'?'1':'0'}:item
    const patch=quantityPatch(template,count)
    if(!patch)return{type:'clarify',message:'Satu sisi, dua sisi, atau gabungan? Sebutkan sisi untuk item baru.'}
    return{type:'items',items:[{...proposal,...patch,paperSize:shorthand.name,mode:'sheets',source:raw,manualSingle:'',manualDouble:'',manualUnit:'',issue:'Mengikuti layanan dan sisi item sebelumnya. Periksa sebelum menambahkan.'}]}
  },'Pakai layanan dan sisi dari item yang mana?')
  const correctionIndex=text.match(/^(?:ubah|koreksi) item (\d+) /)?.[1]
  const correctedItem=correctionIndex?items[Number(correctionIndex)-1]:undefined
  return parseSmartInput(raw,catalog,correctedItem?.customService??catalog.services.find(s=>s.id===correctedItem?.serviceId))
}
