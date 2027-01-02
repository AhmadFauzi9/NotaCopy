import { fixedServicePaper } from '../../../domain/servicePaper'
import { normalizeInput } from './normalizer'
import { oneEditApart } from './aliases'
import { numericInputIssue } from './numericInput'
import {itemQuantityIssue,isBlockingItemIssue,splitItemClauses} from './itemSyntax'
import type {Service} from '../../../domain/models'
import type { ItemProposal, SmartCatalog, SmartIntent } from './types'

export const emptyProposal = (source = ''): ItemProposal => ({ source, candidates: [], serviceId: '', paperSize: '', mode: 'sheets', single: '', double: '', pages: '', copies: '', side: '', manualSingle: '', manualDouble: '', manualUnit: '', quantity: '' })
export const isRemovalCommand=(text:string)=>/^(?:hapus|batalkan)\b/.test(normalizeInput(text).text)&&normalizeInput(text).text!=='batalkan usulan'
/** Nama sesudah "untuk" adalah label item, bukan kata layanan atau kuantitas. */
export function extractItemName(source:string) {
  const match=source.match(/(?:^|\s+)untuk\s+(.+?)(?=\s+(?:\d+|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh)\s+(?:lembar|lbr|halaman|hal|rangkap|buah|buku|satuan|sisi)\b|$)/i)
  return match?{input:source.slice(0,match.index)+' '+source.slice(match.index!+match[0].length),itemName:match[1]!.trim()}:{input:source,itemName:undefined}
}
const amount = (text: string) => text.match(/-?\d+(?:[.,]\d+)?/)?.[0] ?? ''
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
function candidatesFor(text: string, catalog: SmartCatalog) {
  const services = catalog.services.filter(s => s.active)
  // Kode dan nama lengkap lebih spesifik daripada alias umum "fc/fotokopi".
  // Angka pada kode tetap dicocokkan persis; tidak memakai fuzzy angka.
  const codes=services.filter(service=>{
    const code=normalizeInput(service.code).text
    return code&&(` ${text} `.includes(` ${code} `)||` ${text.replace(/\b(fotokopi)(?=[af]\d\b)/g,'$1 ')} `.includes(` ${code} `))
  })
  if(codes.length){const longest=Math.max(...codes.map(s=>normalizeInput(s.code).text.length));return codes.filter(s=>normalizeInput(s.code).text.length===longest).map(s=>s.id)}
  const fullNames=services.filter(service=>{const name=normalizeInput(service.name).text;return name&&` ${text} `.includes(` ${name} `)})
  if(fullNames.length){const longest=Math.max(...fullNames.map(s=>normalizeInput(s.name).text.length));return fullNames.filter(s=>normalizeInput(s.name).text.length===longest).map(s=>s.id)}
  const names = services.map(service => ({ service, code: normalizeInput(service.code).text, name: normalizeInput(service.name).text.replace(/\b(?:a[345]|f4|legal|letter)\b/g, '').trim() }))
  const exact = names.filter(s => (s.code && ` ${text} `.includes(` ${s.code} `)) || (s.name && ` ${text} `.includes(` ${s.name} `)))
  const best = Math.max(0, ...exact.map(s => s.name.length))
  if (best) return exact.filter(s => s.name.length === best).map(s => s.service.id)
  if (/\bfotokopi\b/.test(text)) return services.filter(s => s.kind === 'copy').map(s => s.id)
  if (/\bprint\b/.test(text)) return services.filter(s => s.kind === 'print' && (!/warna/.test(text) || /warna/i.test(s.name)) && (!/hitam putih/.test(text) || /hitam|putih/i.test(s.name))).map(s => s.id)
  const categories = services.filter(s => {
    const category = normalizeInput(s.category).text
    return category.length > 2 && ` ${text} `.includes(` ${category} `)
  })
  if (categories.length) return categories.map(s => s.id)
  // Nama master pengguna bisa berupa "Jilid QA" dengan kategori bebas.
  // Awalan nama hanya menjadi kandidat; lebih dari satu wajib dipilih di form.
  const prefixes = services.filter(s => {
    const first = normalizeInput(s.name).text.split(' ')[0] ?? ''
    return /^[\p{L}]{3,}$/u.test(first) && ` ${text} `.includes(` ${first} `)
  })
  if (prefixes.length) return prefixes.map(s => s.id)
  return []
}
export function parseItem(source: string, catalog: SmartCatalog,contextService?:Service): ItemProposal {
  const p = emptyProposal(source)
  const named=extractItemName(source)
  if(named.itemName)p.itemName=named.itemName
  const numericIssue=numericInputIssue(named.input,catalog)
  if(numericIssue)return {...p,issue:numericIssue}
  let text = normalizeInput(named.input).text.replace(/^(?:sudah saya (?:bilang|sebut)|maksud saya|maksudnya|yang saya maksud|layanan(?:nya)?)\s+/,'')
  const words = [...new Set(catalog.services.filter(s=>s.active).flatMap(s=>normalizeInput(s.name).tokens).filter(word=>/^[\p{L}]{5,}$/u.test(word)))]
  text = text.split(' ').map(word=>{
    if(!/^[\p{L}]{5,}$/u.test(word)||words.includes(word))return word
    const matches=words.filter(name=>oneEditApart(word,name))
    if(matches.length===1){p.issue='Periksa nama layanan yang dikenali sebelum menambahkan.';return matches[0]!}
    if(matches.length>1){p.candidates=catalog.services.filter(s=>s.active&&matches.some(name=>normalizeInput(s.name).tokens.includes(name))).map(s=>s.id);p.issue='Ada beberapa nama layanan yang mirip. Pilih layanan yang dimaksud.'}
    return word
  }).join(' ')
  const fuzzyCandidates=p.candidates
  p.candidates = candidatesFor(text, catalog)
  if(!p.candidates.length&&fuzzyCandidates.length)p.candidates=fuzzyCandidates
  if (p.candidates.length === 1) p.serviceId = p.candidates[0]!
  for (const service of catalog.services) {
    const code = normalizeInput(service.code).text
    if (code) text = text.replace(new RegExp(`\\b${escape(code)}\\b`, 'g'), normalizeInput(service.name).text)
  }
  // Cocokkan nama terpanjang dahulu: B5 JIS berbeda dari B5. Angka nama
  // ukuran (A6, 10 x 14, amplop #10) bukan jumlah pesanan.
  let withoutPaper = ` ${text} `
  const papers = catalog.paperSizes.filter(paper=>paper.active).sort((a,b)=>b.name.length-a.name.length).filter(paper=>{
    const name=` ${normalizeInput(paper.name).text} `
    if(!withoutPaper.includes(name))return false
    withoutPaper=withoutPaper.replaceAll(name,' ')
    return true
  })
  if (papers.length === 1) p.paperSize = papers[0]!.name
  if (papers.length > 1) p.issue = 'Ada beberapa ukuran kertas. Pilih satu untuk item ini.'
  p.mode = /\bhalaman\b/.test(text) ? 'pages' : 'sheets'
  p.pages = text.match(/(\d+) halaman/)?.[1] ?? ''
  p.copies = text.match(/(\d+) rangkap/)?.[1] ?? ''
  const one = /\b1 sisi\b/.test(text), two = /\b2 sisi\b/.test(text)
  p.side = one && two ? 'mixed' : one ? 'single' : two ? 'duplex' : ''
  if ((text.match(/\b1 sisi\b/g)?.length ?? 0) > 1 || (text.match(/\b2 sisi\b/g)?.length ?? 0) > 1 || (text.match(/\bhalaman\b/g)?.length ?? 0) > 1 || (text.match(/\brangkap\b/g)?.length ?? 0) > 1) p.issue = 'Ada jumlah atau sisi berulang. Pisahkan item atau periksa isian.'
  if (p.mode === 'pages' && /\blembar\b/.test(text)) p.issue = 'Jangan campur halaman sumber dan lembar fisik dalam satu item.'
  // Angka sisi adalah parameter, bukan jumlah pesanan.
  const sideCount = (side: 1 | 2) => text.match(new RegExp(`${side} sisi (\\d+) (?:lembar|halaman)`))?.[1]
    ?? text.match(new RegExp(`(\\d+) lembar ${side} sisi`))?.[1]
  if (p.mode === 'sheets') {
    p.single = sideCount(1) ?? ''
    p.double = sideCount(2) ?? ''
    const sheets = text.match(/(\d+) lembar/)?.[1] ?? ''
    if (p.side === 'single' && !p.single) p.single = sheets
    if (p.side === 'duplex' && !p.double) p.double = sheets
    if (p.side === 'single') p.double = '0'
    if (p.side === 'duplex') p.single = '0'
    p.quantity = sheets || text.match(/(\d+) (?:buah|buku|satuan|dokumen|jilid|pcs|pak|dus|set|jasa)/)?.[1] || amount(withoutPaper.replace(/\b[12] sisi\b/g, ''))
    if(p.side==='single'&&!p.single)p.single=p.quantity
    if(p.side==='duplex'&&!p.double)p.double=p.quantity
  }
  if (catalog.services.find(s => s.id === p.serviceId)?.kind === 'unit') p.quantity = p.pages || p.quantity || amount(withoutPaper)
  if (/-\d|\d[.,]\d/.test(text)) p.issue = 'Jumlah harus bilangan bulat. Periksa angka pada pesan.'
  if (/\brangkap\b/.test(text) && p.mode !== 'pages') p.issue = 'Rangkap memerlukan jumlah halaman. Pilih mode halaman dan rangkap.'
  let remaining = text
  const vocabulary = [...catalog.services.flatMap(s => [s.name, s.code, s.category]), ...catalog.paperSizes.map(s => s.name)].map(value => normalizeInput(value).text).sort((a,b) => b.length-a.length)
  const possible=catalog.services.filter(s=>p.candidates.includes(s.id))
  const sharedUnit=possible.length&&possible.every(s=>s.kind===possible[0]!.kind&&normalizeInput(s.unit).text===normalizeInput(possible[0]!.unit).text)?possible[0]:undefined
  const chosen=catalog.services.find(s=>s.id===p.serviceId)??contextService??sharedUnit
  if(chosen?.kind==='unit')vocabulary.push(normalizeInput(chosen.unit).text)
  for (const word of vocabulary) if (word) remaining = remaining.replace(new RegExp(`\\b${escape(word)}\\b`, 'g'), ' ')
  if (p.serviceId) {
    const first = normalizeInput(catalog.services.find(s => s.id === p.serviceId)?.name ?? '').text.split(' ')[0]
    if (first) remaining = remaining.replace(new RegExp(`\\b${escape(first)}\\b`, 'g'), ' ')
  }
  remaining = remaining.replace(/\b(?:fotokopi|print|hitam|putih|warna|lembar|halaman|rangkap|sisi|dan|tambah|buah|buku|satuan|dokumen|pcs|pak|dus|set|jasa|untuk|sebanyak|dengan|jilid|scan|laminasi)\b|\d+|[,;]/g, '').trim()
  if (remaining) p.issue = 'Ada bagian pesan yang belum dikenali. Periksa seluruh isian sebelum menggunakan item.'
  const selected=catalog.services.find(s=>s.id===p.serviceId)
  if(selected&&!p.paperSize)p.paperSize=fixedServicePaper(selected)??''
  const quantityIssue=itemQuantityIssue(text,catalog,chosen)
  if(quantityIssue)p.issue=quantityIssue
  return p
}

export function parseSmartInput(original: string, catalog: SmartCatalog,correctionService?:Service): SmartIntent {
  const raw = original.trim()
  const text = normalizeInput(raw).text
  if (!text) return { type: 'clarify', message: 'Tuliskan layanan atau perintah terlebih dahulu.' }
  if (text.length > 4000) return { type: 'clarify', message: 'Pesan terlalu panjang. Kirim maksimal 4000 karakter.' }
  if (/^(undo|urungkan|kembalikan)$/.test(text)) return { type: 'undo' }
  if (/^(batal|batalkan usulan)$/.test(text)) return { type: 'cancel' }
  if (/^(simpan draft|draft)$/.test(text)) return { type: 'draft' }
  if (/^(simpan|bayar|selesai|bayar simpan)$/.test(text)) return { type: 'checkout' }
  const customer = raw.match(/^(?:atas nama|nama pelanggan|pelanggan)\s+(.+)$/i)
  if (customer) return { type: 'customer', value: customer[1]!.trim() }
  const note = raw.match(/^(?:catatan|catat)\s+(.+)$/i)
  if (note) return { type: 'notes', value: note[1]!.trim() }
  const numericIssue=numericInputIssue(extractItemName(raw).input,catalog)
  if(numericIssue)return {type:'clarify',message:numericIssue}
  if (/\b(nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan)\s+(nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan)\b/i.test(raw)) return { type: 'clarify', message: 'Urutan angka belum jelas. Tulis jumlah dengan angka, misalnya 12 lembar.' }
  if (/\d,\d|\d\.\d{1,2}(?:\D|$)/.test(raw)) return { type: 'clarify', message: 'Angka pecahan belum dapat digunakan. Masukkan bilangan bulat yang jelas.' }
  if (/^diskon\b/.test(text)) {
    if ((text.match(/-?\d+(?:[.,]\d+)?/g)?.length ?? 0) !== 1) return { type: 'clarify', message: 'Masukkan satu nilai diskon yang jelas.' }
    if (/\b(?:bayar|tambah)\b/.test(text)) return { type: 'clarify', message: 'Kirim diskon dan pembayaran sebagai perintah terpisah agar jelas.' }
    const value = amount(text)
    return value ? { type: 'discount', value, kind: /persen|%/.test(text) ? 'percent' : 'amount' } : { type: 'clarify', message: 'Berapa diskonnya? Contoh: diskon 10 persen.' }
  }
  if (/^(bayar|dp|pembayaran)\b/.test(text)) {
    if(!/^(?:bayar|dp|pembayaran) \d+(?: (?:tunai|transfer))?$/.test(text))return{type:'clarify',message:'Tulis satu nominal dan satu metode pembayaran, misalnya bayar 20000 tunai.'}
    if ((text.match(/-?\d+(?:[.,]\d+)?/g)?.length ?? 0) !== 1) return { type: 'clarify', message: 'Masukkan satu jumlah pembayaran yang jelas.' }
    const value = amount(text)
    return value ? { type: 'payment', value, ...(/transfer/.test(text) ? { method: 'Transfer' } : /tunai/.test(text) ? { method: 'Tunai' } : {}) } : { type: 'clarify', message: 'Masukkan jumlah uang yang diterima.' }
  }
  const remove = text.match(/^(?:hapus|batalkan) item (\d+)$/)
  if (remove) return { type: 'delete', index: Number(remove[1]) - 1 }
  if(isRemovalCommand(raw))return{type:'clarify',message:'Sebutkan item nota yang ingin dihapus, misalnya hapus item 1 atau hapus FC-A4.'}
  const correction = text.match(/^(?:ubah|koreksi) item (\d+) (.+)$/)
  if (correction) {
    const command = correction[2]!
    if (/^(?:harga|tarif)\b/.test(command)) {
      const assignments=command.match(/\b(?:1 sisi|2 sisi|satuan) (?:\d+|otomatis)\b/g)??[]
      const targets=assignments.map(value=>value.replace(/ (?:\d+|otomatis)$/,''))
      const remaining=command.replace(/^(?:harga|tarif)\s+/,'').replace(/\b(?:1 sisi|2 sisi|satuan) (?:\d+|otomatis)\b/g,'').replace(/\b(?:dan|harga|tarif)\b/g,'').trim()
      if(remaining||!assignments.length||new Set(targets).size!==targets.length)return{type:'clarify',message:'Tulis satu tarif yang jelas untuk setiap sisi atau satuan. Pisahkan perubahan lain.'}
      const patch: Partial<ItemProposal> = {}
      const one = command.match(/1 sisi (\d+|otomatis)/)?.[1]
      const two = command.match(/2 sisi (\d+|otomatis)/)?.[1]
      if (one !== undefined) patch.manualSingle = one === 'otomatis' ? '' : one
      if (two !== undefined) patch.manualDouble = two === 'otomatis' ? '' : two
      const unit = command.match(/(?:harga|tarif) satuan (\d+|otomatis)/)?.[1]
      if (unit !== undefined) patch.manualUnit = unit === 'otomatis' ? '' : unit
      return Object.keys(patch).length ? { type: 'correct', index: Number(correction[1])-1, patch } : { type: 'clarify', message: 'Contoh: ubah item 1 tarif satu sisi 777 atau tarif dua sisi otomatis.' }
    }
    const value = parseItem(correction[2]!, catalog,correctionService)
    if(value.issue)return{type:'clarify',message:value.issue}
    if(value.serviceId&&correctionService&&value.serviceId!==correctionService.id)return{type:'clarify',message:'Perintah menyebut layanan yang berbeda dari item tujuan. Gunakan Edit item untuk mengganti layanan agar tarif dan jumlah tidak tertukar.'}
    const patch: Partial<ItemProposal> = {}
    for (const key of ['paperSize','side','single','double','pages','copies','quantity'] as const) if (value[key] !== '') Object.assign(patch, { [key]: value[key] })
    if(value.itemName!==undefined)patch.itemName=value.itemName
    if (value.pages) patch.mode = 'pages'
    return Object.keys(patch).length ? { type: 'correct', index: Number(correction[1]) - 1, patch } : { type: 'clarify', message: 'Sebutkan perubahan, misalnya: ubah item 1 20 lembar satu sisi.' }
  }
  // Pecah hanya ketika klausa berikutnya memulai layanan katalog baru.
  const named=extractItemName(raw)
  if(named.itemName&&named.itemName.length>160)return{type:'clarify',message:'Nama item maksimal 160 karakter. Singkat namanya, lalu kirim kembali.'}
  const clauses = splitItemClauses(normalizeInput(named.input.replace(/\r?\n+/g,' ; ')).text,catalog)
  const groups: string[] = []
  for (const clause of clauses) {
    if (groups.length && !candidatesFor(clause, catalog).length) groups[groups.length - 1] += ' dan ' + clause
    else groups.push(clause)
  }
  const items = groups.map(group => parseItem(group, catalog))
  const blocked=items.find(item=>isBlockingItemIssue(item.issue))
  if(blocked)return{type:'clarify',message:blocked.issue!}
  if(named.itemName){if(items.length!==1)return{type:'clarify',message:'Kirim satu layanan dengan nama item per pesan agar namanya tidak tertukar.'};items[0]!.itemName=named.itemName;items[0]!.source=raw}
  if (/\b(?:diskon|bayar|dp|pelanggan|catatan)\b/.test(normalizeInput(named.input).text)) return { type: 'clarify', message: 'Pisahkan layanan dari perintah diskon, pembayaran, pelanggan, atau catatan agar tidak ada bagian terlewat.' }
  // Ukuran dan jumlah boleh disimpan sebagai usulan belum lengkap, bukan menebak layanan.
  const incompletePaperItem=items.length===1&&!!items[0]!.paperSize&&!!(items[0]!.quantity||items[0]!.pages)&&!items[0]!.issue
  if (!items.length || items.every(p => !p.candidates.length)&&!incompletePaperItem) return { type: 'clarify', message: 'Layanan belum dikenali. Pilih layanan pada form, atau tulis nama/kode sesuai daftar layanan.' }
  return { type: 'items', items }
}
