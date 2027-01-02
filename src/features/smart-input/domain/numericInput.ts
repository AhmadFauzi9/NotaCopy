import type { ItemProposal, SmartCatalog } from './types'
import { normalizeInput } from './normalizer'
import {itemQuantityIssue} from './itemSyntax'

/** Periksa sebelum normalisasi agar tanda minus/huruf tidak hilang menjadi angka lain. */
export function numericInputIssue(raw: string, catalog: SmartCatalog): string | null {
  let text = raw.toLocaleLowerCase('id-ID').normalize('NFKC')
  // Nama/kode master dan ukuran kertas dapat berisi angka atau tanda hubung.
  const identifiers = [...catalog.services.flatMap(s => [s.code, s.name]), ...catalog.paperSizes.map(p => p.name)]
    .flatMap(value => [value, normalizeInput(value).text])
    .filter(Boolean).sort((a, b) => b.length - a.length)
  for (const identifier of identifiers) {
    const escaped = identifier.toLocaleLowerCase('id-ID').normalize('NFKC').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    text = text.replace(new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}(?=$|[^\\p{L}\\p{N}])`, 'gu'), '$1 ')
  }
  if (/[+\-−–]\s*\d/.test(text)) return 'Jumlah atau nominal tidak boleh memakai tanda plus/minus. Tulis ulang angkanya dengan jelas.'
  for (const token of text.match(/[\p{L}\p{N}]+/gu) ?? []) {
    if (!/\d/.test(token) || !/\p{L}/u.test(token)) continue
    if (!/^(?:rp)?\d+(?:rb|ribu|k|juta|lembar|lbr|halaman|hal|rangkap|rkp|buah|buku|pcs|pak|dus|set|jasa|satuan|dokumen)?$/.test(token)) {
      return 'Ada angka bercampur huruf yang belum jelas. Gunakan angka saja, misalnya 10, bukan 1O.'
    }
  }
  for (const number of text.match(/\d[\d.,]*/g) ?? []) {
    const value = number.replace(/[.,]+$/, '')
    if (/[.,]/.test(value) && !/^\d{1,3}(?:\.\d{3})+$/.test(value)) return 'Angka pecahan atau pemisah angka belum jelas. Gunakan bilangan bulat, misalnya 1500 atau 1.500.'
    if (!Number.isSafeInteger(Number(value.replaceAll('.', '')))) return 'Angka terlalu besar. Gunakan bilangan bulat dalam batas aman.'
  }
  return null
}

/** Usulan sesi lama wajib diisi ulang, bukan cukup mengakui peringatan umum. */
export function resetInvalidNumericProposal(proposal: ItemProposal, catalog: SmartCatalog, input=proposal.source): ItemProposal {
  const issue=numericInputIssue(input,catalog)??itemQuantityIssue(normalizeInput(input).text,catalog,proposal.customService??catalog.services.find(s=>s.id===proposal.serviceId))
  if(!issue)return proposal
  return {...proposal,source:'',issue,quantity:'',single:'',double:'',pages:'',copies:'',side:'',manualSingle:'',manualDouble:'',manualUnit:'',unconfirmedCopies:undefined}
}
