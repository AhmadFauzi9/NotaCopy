import type { PaperSize, Service } from './models'

/** Ukuran yang sudah dikonfigurasi milik layanan mengalahkan pilihan global. */
export function servicePapers(service:Service,papers:PaperSize[]) {
 const active=papers.filter(p=>p.active)
 const configured=Object.keys(service.paperPricing??{})
 return configured.length?active.filter(p=>configured.includes(p.name)):active
}
export function servicePaper(service:Service,papers:PaperSize[],preferred?:string) {
 const available=servicePapers(service,papers)
 return available.find(p=>p.name===preferred)?.name??available.find(p=>p.default)?.name??available[0]?.name??''
}
