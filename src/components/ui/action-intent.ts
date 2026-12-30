export type ActionIntent = 'save' | 'payment' | 'document' | 'edit' | 'information' | 'history' | 'share' | 'neutral' | 'destructive'
/** Jembatan label UI lama ke peran bersama; komponen baru boleh memberi intent eksplisit. */
export function actionIntent(label: string): ActionIntent {
  if (/^(batal|kembali|tutup|lewati|jangan)(\b|$)/i.test(label.trim())) return 'neutral'
  if (/hapus|buang|batalkan|putuskan|nonaktifkan|reset data/i.test(label)) return 'destructive'
  if (/bagikan|berbagi/i.test(label)) return 'share'
  if (/riwayat/i.test(label)) return 'history'
  if (/^simpan\b/i.test(label.trim())&&!/pdf|pembayaran/i.test(label)) return 'save'
  if (/cetak|pdf|unduh|ekspor/i.test(label)) return 'document'
  if (/bayar|lunasi|pelunasan/i.test(label)) return 'payment'
  if (/simpan|cadangkan|backup sekarang|buat nota|tambahkan ke nota/i.test(label)) return 'save'
  if (/edit|ubah/i.test(label)) return 'edit'
  if (/detail|lihat|informasi|periksa/i.test(label)) return 'information'
  return 'neutral'
}
