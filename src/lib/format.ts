export const rupiah = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount)
export const dateTime = (date: string) => new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date))

/** Nama tampilan saja; draft belum memperoleh nomor nota final. */
export const transactionLabel = (transaction: { id: string; draft?: boolean; date: string }) =>
  transaction.draft ? `Draft · ${dateTime(transaction.date)}` : transaction.id
