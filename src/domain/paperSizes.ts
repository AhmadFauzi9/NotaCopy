import type { PaperSize } from './models'

// Ukuran standar Microsoft/ISO dalam mm. F4 mempertahankan ukuran NotaCopy sebelumnya.
export const standardPaperSizes = [
  { name:'A3', width:297, height:420 },
  { name:'A4', width:210, height:297 },
  { name:'A5', width:148, height:210 },
  { name:'A6', width:105, height:148 },
  { name:'F4', width:210, height:330 },
  { name:'Letter', width:215.9, height:279.4 },
  { name:'Legal', width:215.9, height:355.6 },
  { name:'Executive', width:184.15, height:266.7 },
  { name:'Statement', width:139.7, height:215.9 },
  { name:'Tabloid', width:279.4, height:431.8 },
  { name:'Ledger', width:431.8, height:279.4 },
  { name:'Folio', width:215.9, height:330.2 },
  { name:'Quarto', width:215, height:275 },
  { name:'10 x 14', width:254, height:355.6 },
  { name:'B4', width:250, height:353 },
  { name:'B5', width:176, height:250 },
  { name:'B4 JIS', width:257, height:364 },
  { name:'B5 JIS', width:182, height:257 },
  { name:'Amplop DL', width:110, height:220 },
  { name:'Amplop C3', width:324, height:458 },
  { name:'Amplop C4', width:229, height:324 },
  { name:'Amplop C5', width:162, height:229 },
  { name:'Amplop C6', width:114, height:162 },
  { name:'Amplop #10', width:104.775, height:241.3 },
] as const

export function paperDimensions(name:string): [number,number] | undefined {
  const paper=standardPaperSizes.find(p=>p.name.toLowerCase()===name.trim().toLowerCase())
  return paper?[paper.width,paper.height]:undefined
}

export type PaperDimensionUnit = 'mm' | 'cm'

export function paperDimensionsLabel(name:string,unit:PaperDimensionUnit='mm') {
  const dimensions=paperDimensions(name)
  return dimensions?formatPaperDimensions(dimensions,unit):undefined
}

export function formatPaperDimensions(dimensions:readonly number[],unit:PaperDimensionUnit='mm') {
  return dimensions.map(value=>(unit==='cm'?value/10:value).toLocaleString('id-ID',{maximumFractionDigits:4})).join(' × ')+' '+unit
}

/** Libellé uniquement : le nom stocké et les dimensions de calcul ne changent pas. */
export function paperOptionLabel(name:string,unit:PaperDimensionUnit='mm',custom?:readonly [number,number]) {
  const dimensions=paperDimensionsLabel(name,unit)
  if(dimensions)return `${name} — ${dimensions}`
  const thermal=name.match(/^(?:Thermal )?(58|80) mm$/)
  if(thermal)return `${name} — lebar ${formatPaperDimensions([Number(thermal[1])],unit)}`
  if(name==='Custom'&&custom)return `${name} — ${formatPaperDimensions(custom,unit)}`
  return name==='Custom'?`${name} — sesuai pengaturan`:`${name} — ukuran belum ditentukan`
}

/** Tambahkan hanya ukuran yang belum ada, tanpa mengubah konfigurasi/ID pengguna. */
export function completePaperSizes(existing:PaperSize[]):PaperSize[] {
  const names=new Set(existing.map(p=>p.name.trim().toLowerCase()))
  const ids=new Set(existing.map(p=>p.id))
  const additions=standardPaperSizes.filter(p=>!names.has(p.name.toLowerCase())).map(p=>{
    const base='paper-standard-'+p.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')
    let id=base
    for(let suffix=2;ids.has(id);suffix++)id=base+'-'+suffix
    ids.add(id)
    return{id,name:p.name,active:true,favorite:!existing.length&&p.name==='A4',default:!existing.length&&p.name==='A4'}
  })
  return [...existing,...additions]
}
