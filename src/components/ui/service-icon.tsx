import { Copy, Layers, Notebook, Palette, Printer, ScanLine, Wrench } from 'lucide-react'
import type { Service } from '../../domain/models'

/** Identitas visual saja, mengikuti jenis/nama/kategori layanan aktual. */
export function ServiceIcon({service,size=20}:{service:Pick<Service,'kind'|'name'|'category'>;size?:number}) {
 const text=`${service.name} ${service.category}`.toLocaleLowerCase('id-ID')
 if(service.kind==='copy')return <Copy size={size} data-service-icon="copy"/>
 if(service.kind==='print')return /\b(warna|color|colour)\b/.test(text)
  ? <span className="service-color-glyph" data-service-icon="color-print"><Printer size={size}/><Palette className="service-glyph-detail" size={11}/></span>
  : <Printer size={size} data-service-icon="print"/>
 if(/\b(jilid|binding|spiral)\b/.test(text))return <Notebook size={size} data-service-icon="binding"/>
 if(/\b(laminasi|laminating|laminate)\b/.test(text))return <Layers size={size} data-service-icon="lamination"/>
 if(/\b(scan|scanner|pindai|pemindaian)\b/.test(text))return <ScanLine size={size} data-service-icon="scan"/>
 return <Wrench size={size} data-service-icon="custom"/>
}
