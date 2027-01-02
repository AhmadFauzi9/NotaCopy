import { fixedServicePaper } from '../../../domain/servicePaper'
import { itemCalculation } from '../../../domain/invoiceCalculation'
import { needsDuplexRate, needsFreeConfirmation, zeroPriceKey } from '../../../domain/pricingReadiness'
import { proposalToItem, serviceNeedsPaper } from './adapter'
import { normalizeInput } from './normalizer'
import { emptyProposal, extractItemName, parseItem, parseSmartInput } from './parser'
import type { ItemProposal, SmartCatalog } from './types'
import { numericInputIssue } from './numericInput'
import {unitInputIssue,isBlockingItemIssue,unitQuantityValue} from './itemSyntax'

export type Slot='service'|'paper'|'itemName'|'quantity'|'pages'|'copies'|'confirmCopies'|'side'|'single'|'double'|'priceSingle'|'priceDouble'|'priceUnit'|'free'|'customChoice'|'review'
export interface FollowUp {slot:Slot;question:string;replies:string[]}
const positive=(v:string)=>/^\d+$/.test(v)&&Number.isSafeInteger(Number(v))&&Number(v)>0
export function nextFollowUp(p:ItemProposal,catalog:SmartCatalog,askItemName=false):FollowUp|null {
  const service=p.customService??catalog.services.find(s=>s.active&&s.id===p.serviceId)
  if(!service)return{slot:'service',question:'Pilih layanan yang dimaksud.',replies:catalog.services.filter(s=>s.active&&(!p.candidates.length||p.candidates.includes(s.id))).map(s=>catalog.services.filter(other=>other.active&&other.name===s.name).length>1?`${s.name} ${s.code}`:s.name)}
  const fixed=!p.customService&&fixedServicePaper(service)
  if(fixed&&p.paperSize&&p.paperSize!==fixed)return{slot:'paper',question:`${service.name} memakai ukuran ${fixed}. Pilih layanan lain jika membutuhkan ${p.paperSize}.`,replies:[fixed,'Batal']}
  if(serviceNeedsPaper(service)&&!catalog.paperSizes.some(paper=>paper.active&&paper.name===p.paperSize))return{slot:'paper',question:'Pakai ukuran kertas apa?',replies:catalog.paperSizes.filter(p=>p.active).map(p=>p.name)}
  if(askItemName&&!p.itemName?.trim()&&!p.itemNameSkipped)return{slot:'itemName',question:'Apa nama itemnya?',replies:['Lewati']}
  if(service.kind==='unit'&&!positive(p.quantity))return{slot:'quantity',question:`Mau berapa ${service.unit}?`,replies:[]}
  if(service.kind!=='unit'){
    if(p.mode==='pages'){
      if(!positive(p.pages))return{slot:'pages',question:'Berapa halaman?',replies:[]}
      if(p.unconfirmedCopies)return{slot:'confirmCopies',question:`${p.pages} halaman${p.side==='duplex'?' bolak-balik':p.side==='single'?' satu sisi':''}. Angka ${p.unconfirmedCopies} tadi untuk jumlah rangkap?`,replies:[`Ya, ${p.unconfirmedCopies} rangkap`,'Ubah jumlah']}
      if(!positive(p.copies))return{slot:'copies',question:'Berapa rangkap?',replies:[]}
    }else if(p.side!=='mixed'&&!positive(p.quantity|| (p.side==='duplex'?p.double:p.single)))return{slot:'quantity',question:'Mau berapa lembar?',replies:[]}
    if(!p.side)return{slot:'side',question:'Satu sisi atau dua sisi?',replies:p.mode==='pages'?['Satu sisi','Dua sisi']:['Satu sisi','Dua sisi','Gabungan','Halaman dan rangkap']}
    if(p.mode==='sheets'&&p.side==='mixed'){
      if(!/^\d+$/.test(p.single))return{slot:'single',question:'Berapa lembar satu sisi?',replies:[]}
      if(!/^\d+$/.test(p.double))return{slot:'double',question:'Berapa lembar dua sisi?',replies:[]}
    }
  }
  if(p.issue)return{slot:'review',question:p.issue,replies:['Isian sudah benar','Edit isian','Batal']}
  let item
  try{item=proposalToItem(p,catalog)}catch{return{slot:'review',question:'Periksa isian jumlah dan tarif.',replies:['Edit isian','Batal']}}
  const result=itemCalculation(item,catalog.services)!
  if(needsDuplexRate(item,catalog.services))return{slot:'priceDouble',question:'Berapa tarif dua sisi per lembar?',replies:['Gratis','Edit isian','Batal']}
  if(needsFreeConfirmation(item,catalog.services)){
    const single=service.kind==='unit'?result.unitPrice===0:result.singleSidedSheets>0&&result.unitPrice===0
    const double=service.kind!=='unit'&&result.doubleSidedSheets>0&&(result.duplexUnitPrice??0)===0
    if(single&&(service.kind==='unit'?p.manualUnit:p.manualSingle)==='')return{slot:service.kind==='unit'?'priceUnit':'priceSingle',question:service.kind==='unit'?`${p.customService?'Layanan '+service.name+' belum tersedia. ':''}Berapa harga per ${service.unit}?`:'Berapa tarif satu sisi per lembar?',replies:['Gratis','Edit isian','Batal']}
    if(double&&p.manualDouble==='')return{slot:'priceDouble',question:'Berapa tarif dua sisi per lembar?',replies:['Gratis','Edit isian','Batal']}
    return{slot:'free',question:'Konfirmasi layanan ini gratis?',replies:['Ya, gratis','Ubah tarif','Batal']}
  }
  if(p.customService&&!p.customChoice)return{slot:'customChoice',question:'Simpan sebagai layanan baru atau gunakan sekali saja?',replies:['Simpan sebagai layanan baru','Gunakan sekali saja','Batal']}
  return null
}

/** Gabungkan parameter eksplisit dari parser yang sama; slot tunggal hanya fallback. */
function mergeAnswer(p:ItemProposal,raw:string,catalog:SmartCatalog):ItemProposal|null {
  const named=extractItemName(raw)
  if((named.itemName?.length??0)>160)return null
  const normalized=normalizeInput(named.input).text
  const correction=/^(?:ubah|ganti|koreksi|jadi|jumlah(?:nya)?|yang tadi|bukan)\b/.test(normalized)
  const text=normalized.replace(/^bukan .+? tapi /,'').replace(/^(?:ubah|ganti|koreksi)(?: jumlah(?:nya)?| sisi(?: cetak)?| ukuran(?: kertas)?| metode(?: perhitungan)?)?\s+/,'').replace(/^(?:(?:jumlah(?:nya)?|yang tadi)\s+)?(?:jadi|menjadi)\s+/,'')
  const parsed=parseItem(text,catalog,p.customService??catalog.services.find(s=>s.id===p.serviceId))
  const pages=/\bhalaman\b/.test(text), sheets=/\blembar\b/.test(text), copies=/\d+ rangkap\b/.test(text)
  const modes=/^halaman dan rangkap$/.test(text)
  // Jangan menebak angka rusak, beberapa layanan, atau parameter yang bertentangan.
  if(parsed.issue&&!(copies&&positive(p.pages)&&parsed.issue==='Rangkap memerlukan jumlah halaman. Pilih mode halaman dan rangkap.'))return null
  if(parsed.candidates.length>1)return null
  if(p.side==='mixed'&&!parsed.side&&/^\d+ lembar$/.test(text))return null
  const numericCorrection=correction&&/^\d+$/.test(text)
  if(!parsed.serviceId&&!parsed.paperSize&&!parsed.side&&!pages&&!sheets&&!copies&&!modes&&!numericCorrection&&!named.itemName)return null
  const next={...p}
  if(named.itemName)next.itemName=named.itemName
  if(parsed.serviceId){next.serviceId=parsed.serviceId;next.candidates=parsed.candidates;next.issue=undefined;if(next.serviceId!==p.serviceId){next.customService=undefined;next.customChoice=undefined}}
  if(parsed.paperSize)next.paperSize=parsed.paperSize
  if(pages||copies||modes){
    next.mode='pages'
    if(p.mode!=='pages'){
      const previous=p.side==='mixed'?'':p.quantity|| (p.side==='duplex'?p.double:p.single)
      next.unconfirmedCopies=!parsed.copies&&positive(previous)?previous:undefined
      next.quantity='';next.single='';next.double='';next.copies=''
      if(next.side==='mixed')next.side=''
    }
    if(parsed.pages)next.pages=parsed.pages
    if(parsed.copies){next.copies=parsed.copies;next.unconfirmedCopies=undefined}
  }else if(sheets){next.mode='sheets';next.pages='';next.copies='';next.unconfirmedCopies=undefined}
  if(parsed.side)next.side=parsed.side
  if(next.mode==='sheets'){
    if(parsed.quantity)next.quantity=parsed.quantity
    const count=parsed.quantity||next.quantity||(p.side==='duplex'?p.double:p.single)
    if(next.side==='single'){next.single=count;next.double='0'}
    if(next.side==='duplex'){next.double=count;next.single='0'}
    if(next.side==='mixed'){
      if(parsed.single!=='')next.single=parsed.single
      if(parsed.double!=='')next.double=parsed.double
      if(p.side!=='mixed'&&!parsed.single&&!parsed.double){next.single='';next.double=''}
    }
  }
  const service=next.customService??catalog.services.find(s=>s.id===next.serviceId)
  if(service?.kind==='unit'&&parsed.quantity)next.quantity=parsed.quantity
  return next
}

export function answerFollowUp(p:ItemProposal,raw:string,catalog:SmartCatalog,askItemName=false):ItemProposal|null {
  const question=nextFollowUp(p,catalog,askItemName)
  if(!question)return p
  const text=normalizeInput(raw).text.replace(/^rp\s*/,'').trim(),next={...p}
  if(question.slot==='review'&&text==='isian sudah benar'&&numericInputIssue(extractItemName(p.source).input,catalog))return null
  if(question.slot==='itemName'&&/^(?:lewati|tanpa nama|tidak pakai nama|kosongkan)$/.test(text))return{...p,itemName:undefined,itemNameSkipped:true}
  if(question.slot==='itemName'&&/[a-z]/i.test(raw)&&raw.trim().length<=160){
    const explicit=/\b\d+\s*(?:lembar|halaman|hal|rangkap|sisi|buah|buku)\b|\b(?:satu sisi|dua sisi|bolak balik)\b|^(?:ubah|ganti|koreksi)\b/.test(text)
      ||catalog.services.some(s=>normalizeInput(s.code).text===text)
      ||catalog.paperSizes.some(paper=>normalizeInput(paper.name).text===text)
    const intent=parseSmartInput(raw,catalog)
    if(!explicit&&['items','clarify'].includes(intent.type))return{...p,itemName:raw.trim(),itemNameSkipped:false}
  }
  const currentService=p.customService??catalog.services.find(s=>s.id===p.serviceId)
  const number=question.slot==='quantity'&&currentService?.kind==='unit'?unitQuantityValue(text,currentService):text.match(/^(\d+)(?:\s+(?:lembar|halaman|rangkap|buah|buku|satuan|dokumen|pcs|pak|dus|set|jasa|rupiah))?$/)?.[1]
  if(numericInputIssue(extractItemName(raw).input,catalog))return null
  if(question.slot==='quantity'&&unitInputIssue(text,p.customService??catalog.services.find(s=>s.id===p.serviceId)))return null
  if(question.slot==='confirmCopies'){
    const yes=text.match(/^ya\s*,?\s*(?:(\d+) rangkap)?$/)
    if(yes){if(yes[1]&&yes[1]!==p.unconfirmedCopies)return null;return{...p,copies:p.unconfirmedCopies!,unconfirmedCopies:undefined}}
    if(/^(ubah jumlah|tidak|bukan)$/.test(text))return{...p,copies:'',unconfirmedCopies:undefined}
  }
  const merged=mergeAnswer(p,raw,catalog)
  if(merged)return merged
  if(question.slot==='itemName'){
    const name=raw.trim()
    const intent=parseSmartInput(raw,catalog)
    if(!name||name.length>160||/^\d+$/.test(text)||!['items','clarify'].includes(intent.type))return null
    return{...p,itemName:name,itemNameSkipped:false}
  }
  switch(question.slot){
    case 'confirmCopies':return null
    case 'service': {const matches=catalog.services.filter(s=>s.active&&[normalizeInput(s.name).text,normalizeInput(s.code).text,normalizeInput(s.name+' '+s.code).text].includes(text));if(matches.length!==1)return null;next.serviceId=matches[0]!.id;next.issue=undefined;break}
    case 'paper': {const paper=catalog.paperSizes.find(p=>p.active&&normalizeInput(p.name).text===text);if(!paper)return null;next.paperSize=paper.name;break}
    case 'side': if(text==='1 sisi'){next.side='single';next.single=p.quantity||p.single;next.double='0'}else if(text==='2 sisi'){next.side='duplex';next.double=p.quantity||p.double;next.single='0'}else if(text==='gabungan'){next.side='mixed';next.single='';next.double=''}else if(text==='halaman dan rangkap'){next.mode='pages';next.side='';next.pages='';next.copies=''}else return null;break
    case 'quantity': if(!number||!positive(number))return null;next.quantity=number;if(p.side==='single')next.single=number;if(p.side==='duplex')next.double=number;break
    case 'pages':case 'copies':case 'single':case 'double': if(number===undefined||(question.slot!=='single'&&question.slot!=='double'&&!positive(number)))return null;next[question.slot]=number;break
    case 'priceSingle':case 'priceDouble':case 'priceUnit': {
      if(text!=='gratis'&&(!number||!Number.isSafeInteger(Number(number))))return null
      const value=text==='gratis'?'0':number!
      if(question.slot==='priceSingle')next.manualSingle=value
      if(question.slot==='priceDouble')next.manualDouble=value
      if(question.slot==='priceUnit')next.manualUnit=value
      break
    }
    case 'free': if(!/^(ya\s*,?\s*gratis|gratis)$/.test(text))return null;try{next.freePriceConfirmation=zeroPriceKey(proposalToItem(p,catalog),catalog.services)??undefined}catch{return null}break
    case 'customChoice':if(text==='simpan sebagai layanan baru')next.customChoice='master';else if(text==='gunakan sekali saja')next.customChoice='once';else return null;break
    case 'review':if(text!=='isian sudah benar')return null;next.issue=undefined;break
  }
  if(next.customService&&next.manualUnit!=='')next.customService={...next.customService,price:Number(next.manualUnit)}
  return next
}

export function unknownServiceProposal(raw:string,catalog:SmartCatalog):ItemProposal|null {
  if(/^(?:hapus|batalkan)\b/i.test(raw.trim()))return null
  if(numericInputIssue(extractItemName(raw).input,catalog))return null
  const parsed=parseSmartInput(raw,catalog)
  if(parsed.type==='clarify'&&isBlockingItemIssue(parsed.message))return null
  if(parsed.type==='items'&&parsed.items.some(item=>item.candidates.length))return null
  if(parsed.type!=='clarify'&&!(parsed.type==='items'&&parsed.items.length===1&&parsed.items[0]?.issue))return null
  const named=extractItemName(raw)
  const match=normalizeInput(named.input).text.match(/^([\p{L}][\p{L}\d\s.-]{1,79})\s+(\d+)\s+(buah|lembar|buku|dokumen|halaman|satuan|pcs|pak|dus|set|jasa)$/u)
  if(!match||!positive(match[2]!))return null
  const name=match[1]!.trim(),unit=match[3]!,id='once-'+crypto.randomUUID()
  if(catalog.paperSizes.some(paper=>(' '+name+' ').includes(' '+normalizeInput(paper.name).text+' ')))return null
  if(catalog.services.some(s=>normalizeInput(s.name).text===name||normalizeInput(s.code).text===name))return null
  return {...emptyProposal(raw),itemName:named.itemName,serviceId:id,quantity:match[2]!,customService:{id,code:'SEKALI',name,category:'Lainnya',unit,kind:'unit',price:0,volumePricingEnabled:false,tiers:[],active:true}}
}

