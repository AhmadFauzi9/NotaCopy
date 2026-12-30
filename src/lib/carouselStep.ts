/** Satu langkah mengikuti awal kartu, termasuk langkah terakhir yang dibatasi ujung track. */
export function adjacentCarouselOffset(current:number,starts:readonly number[],maximum:number,direction:-1|1):number {
 const positions=[...new Set([0,...starts.map(start=>Math.max(0,Math.min(maximum,start))),maximum])].sort((a,b)=>a-b)
 return direction===1
  ? positions.find(position=>position>current+2)??maximum
  : positions.findLast(position=>position<current-2)??0
}
