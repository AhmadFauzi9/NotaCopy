import type {Service} from '../../../domain/models'
import type {SmartCatalog} from './types'
import {normalizeInput} from './normalizer'
const escape=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
const ambiguous='Jumlah pada pesan belum jelas. Pisahkan item atau tulis satu jumlah untuk setiap sisi, halaman, atau rangkap.'
const countAliases=['pcs','pc','buah','biji','satuan']
const allowedUnits=(service:Service)=>{const unit=normalizeInput(service.unit).text;return countAliases.includes(unit)?countAliases:[unit,'buah','satuan']}
export function unitQuantityValue(text:string,service:Service):string|undefined{return text.match(new RegExp(`^(\\d+)(?: (${allowedUnits(service).map(escape).join('|')}))?$`))?.[1]}
export const isBlockingItemIssue=(issue?:string)=>!!issue&&(issue===ambiguous||issue.startsWith('Satuan pada pesan')||issue.startsWith('Ada beberapa layanan dalam satu item'))
export function unitInputIssue(text:string,service?:Service):string|null{
 if(!service)return null
 const expected=normalizeInput(service.unit).text
 const allowed=service.kind==='unit'?allowedUnits(service):['lembar','halaman','rangkap']
 const units=[expected,...countAliases,'pak','dus','rim','lusin','kotak','buku','lembar','halaman','rangkap','dokumen','jasa','set','paket','layanan'].filter(Boolean).sort((a,b)=>b.length-a.length)
 const actual=[...text.matchAll(new RegExp(`\\b\\d+ (${units.map(escape).join('|')})(?= |$)`,'g'))].map(m=>m[1]!)
 return actual.some(unit=>!allowed.includes(unit))?`Satuan pada pesan berbeda dari ${service.unit} untuk ${service.name}. Tulis jumlah dalam ${service.unit}; konversi kemasan tidak dilakukan otomatis.`:null
}
export function itemQuantityIssue(text:string,catalog:SmartCatalog,service?:Service):string|null{
 const mentions:{start:number;end:number;id:string}[]=[]
 for(const s of catalog.services.filter(s=>s.active))for(const value of [s.name,s.code]){
  const name=normalizeInput(value).text;if(!name)continue
  for(const m of text.matchAll(new RegExp(`(^| )(${escape(name)})(?= |$)`,'g'))){const start=m.index+m[1]!.length;mentions.push({start,end:start+name.length,id:s.id})}
 }
 const taken:typeof mentions=[]
 for(const mention of mentions.sort((a,b)=>(b.end-b.start)-(a.end-a.start)))if(!taken.some(t=>mention.start<t.end&&mention.end>t.start))taken.push(mention)
 if(new Set(taken.map(t=>t.id)).size>1)return 'Ada beberapa layanan dalam satu item. Pisahkan dengan koma, titik koma, atau baris baru agar jumlahnya tidak tertukar.'
 let counted=` ${text} `
 for(const value of [...catalog.services.flatMap(s=>[s.name,s.code]),...catalog.paperSizes.map(p=>p.name)].map(v=>normalizeInput(v).text).filter(Boolean).sort((a,b)=>b.length-a.length))counted=counted.replace(new RegExp(`(^| )${escape(value)}(?= |$)`,'g'),' ')
 const unitIssue=unitInputIssue(counted,service)
 if(unitIssue)return unitIssue
 const one=/\b1 sisi\b/.test(counted),two=/\b2 sisi\b/.test(counted)
 const numbers=counted.replace(/\b[12] sisi\b/g,'').match(/\b\d+\b/g)??[]
 const pages=service?.kind!=='unit'&&/\bhalaman\b/.test(counted)
 const expected=pages?1+Number(/\brangkap\b/.test(counted)):one&&two?2:1
 if(numbers.length>expected)return ambiguous
 if(one&&two&&numbers.length===2){
  const side=(n:number)=>new RegExp(`\\b${n} sisi \\d+ lembar\\b|\\b\\d+ lembar ${n} sisi\\b`).test(counted)
  if(!side(1)||!side(2))return ambiguous
 }
 return null
}
/** Pemisah di dalam nama master tidak boleh memecah identitas layanan. */
export function splitItemClauses(text:string,catalog:SmartCatalog):string[]{
 const spans:{start:number;end:number}[]=[]
 for(const service of catalog.services.filter(s=>s.active))for(const value of [service.name,service.code]){
  const name=normalizeInput(value).text
  if(!/[,;]|\b(?:dan|tambah)\b/.test(name))continue
  for(const m of text.matchAll(new RegExp(`(^| )(${escape(name)})(?= |$)`,'g'))){const start=m.index+m[1]!.length;spans.push({start,end:start+name.length})}
 }
 const clauses:string[]=[];let start=0
 for(const m of text.matchAll(/[,;]|\b(?:dan|tambah)\b/g)){
  if(spans.some(span=>m.index>=span.start&&m.index+m[0].length<=span.end))continue
  clauses.push(text.slice(start,m.index).trim());start=m.index+m[0].length
 }
 clauses.push(text.slice(start).trim());return clauses.filter(Boolean)
}
