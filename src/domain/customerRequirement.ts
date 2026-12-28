export const customerNameMessage='Isi nama pelanggan agar nota mudah dicari di Transaksi dan Pesanan.'
export function customerNameError(value:string|undefined):string|null {
  return value?.trim()?null:customerNameMessage
}
