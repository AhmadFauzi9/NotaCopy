import type {Service} from './models'

const words=(value:string)=>value.normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim()

/** Saran kode layanan baru; bukan migrasi kode katalog atau snapshot nota lama. */
export function defaultServiceCode(service:Pick<Service,'kind'|'name'>,paperNames:string[]=[]){
 const prefix=service.kind==='copy'?'FC':service.kind==='print'?'PR':'CUS'
 const name=words(service.name)
 const color=service.kind==='unit'?'':/\b(?:HITAM PUTIH|BLACK(?: AND)? WHITE|BW)\b/.test(name)?'BW':/\b(?:WARNA|COLOR|COLOUR)\b/.test(name)?'C':''
 const paper=paperNames.map(value=>words(value)).filter(Boolean).sort((a,b)=>b.length-a.length).find(value=>` ${name} `.includes(` ${value} `))
 return [prefix,color,paper?.replaceAll(' ','-')].filter(Boolean).join('-')
}

export function uniqueServiceCode(base:string,services:Pick<Service,'code'>[]){
 const used=new Set(services.map(service=>service.code.trim().toUpperCase()))
 if(!used.has(base.toUpperCase()))return base
 let suffix=2
 while(used.has(`${base}-${suffix}`.toUpperCase()))suffix++
 return `${base}-${suffix}`
}
