// Rapikan teks tanpa Number()/pembulatan agar digit nominal tidak berubah.
export function normalizeNumberInput(value: string): string {
  return value.replace(/^([+-]?)0+(?=\d)/, '$1')
}
