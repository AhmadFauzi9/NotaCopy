import type {Transaction} from './models'
export const draftReference=(value:number)=>`DRF-${String(value).padStart(6,'0')}`
export function assignDraftReferences(transactions:Transaction[],sequence=0){
 const number=(value?:string)=>/^DRF-\d{6,}$/.test(value??'')?Number(value!.slice(4)):0
 let last=Math.max(sequence,...transactions.map(t=>number(t.draftNumber)),0)
 const used=new Set<string>()
 const rows=transactions.map(t=>{
  if(t.draftNumber&&!used.has(t.draftNumber)){used.add(t.draftNumber);return t}
  if(!t.draft)return t
  const draftNumber=draftReference(++last);used.add(draftNumber);return{...t,draftNumber}
 })
 return{transactions:rows,sequence:last}
}
