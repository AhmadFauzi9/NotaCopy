import { copyAliases } from './aliases'
const units: Record<string, number> = { nol: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9 }
const numberWords = new Set([...Object.keys(units), 'sepuluh','sebelas','belas','puluh','seratus','ratus','seribu','ribu','sejuta','juta','rb','k'])
const digitMultipliers = new Set(['puluh','ratus','ribu','rb','k','juta'])

function wordsToNumber(words: string[]): number {
  let total = 0, group = 0
  for (const word of words) {
    if (units[word] !== undefined) group += units[word]
    else if (/^\d+$/.test(word)) group += Number(word)
    else if (word === 'sepuluh') group += 10
    else if (word === 'sebelas') group += 11
    else if (word === 'belas') group += 10
    else if (word === 'puluh') group += (group % 10) * 9
    else if (word === 'seratus') group += 100
    else if (word === 'ratus') group += (group % 10) * 99
    else if (word === 'seribu') { total += 1000; group = 0 }
    else if (word === 'sejuta') { total += 1000000; group = 0 }
    else if (['ribu','rb','k'].includes(word)) { total += group * 1000; group = 0 }
    else if (word === 'juta') { total += group * 1000000; group = 0 }
  }
  return total + group
}
export function normalizeInput(original: string) {
  const text = original.toLocaleLowerCase('id-ID').normalize('NFKC')
    .replace(/rp\s*(?=\d)/g, '')
    .replace(/\b\d{1,3}(?:\.\d{3})+\b/g, value => value.replaceAll('.', ''))
    .replace(/(\d)\s*(rb|ribu|k)\b/g, '$1 $2')
    .replace(copyAliases, 'fotokopi')
    .replace(/\b(?:lbr|lembaran)\b/g, 'lembar').replace(/\bhal\b/g, 'halaman')
    .replace(/\brkp\b/g, 'rangkap').replace(/\b(?:bw|b\/w|hvs hitam putih)\b/g, 'hitam putih')
    .replace(/bolak[ -]*balik|\bduplex\b/g, 'dua sisi')
    .replace(/\b(?:scaner|scanning|pindai)\b/g, 'scan')
  const tokens = text.match(/-?\d+(?:[.,]\d+)?|[\p{L}\d]+|[%;,×]/gu) ?? []
  const result: string[] = []
  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index]!
    if (numberWords.has(token) || (/^\d+$/.test(token) && digitMultipliers.has(tokens[index + 1] ?? ''))) {
      const words = [token]
      while (index + 1 < tokens.length && numberWords.has(tokens[index + 1]!)) words.push(tokens[++index]!)
      result.push(String(wordsToNumber(words)))
    } else result.push(token)
  }
  return { original, text: result.join(' '), tokens: result }
}
