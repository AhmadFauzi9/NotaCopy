/** Alias layanan saja. Angka, pembayaran, ukuran dan tarif tidak dikoreksi fuzzy. */
export const copyAliases = /\b(?:potocopy|potokopi|photocopy|fotocopy|fotocpy|fotokpi|fotkopi|foto\s+kopi|fc)\b/g
export function oneEditApart(a: string, b: string): boolean {
  if (Math.abs(a.length-b.length)>1 || a===b) return false
  if(a.length===b.length){const indexes=[...a].flatMap((c,i)=>c!==b[i]?[i]:[]);return indexes.length===1 || indexes.length===2 && indexes[1]===indexes[0]!+1 && a[indexes[0]!]===b[indexes[1]!] && a[indexes[1]!]===b[indexes[0]!]}
  const [short,long]=a.length<b.length?[a,b]:[b,a]
  let i=0,j=0,edits=0
  while(i<short.length&&j<long.length){if(short[i]===long[j]){i++;j++}else{j++;if(++edits>1)return false}}
  return true
}
