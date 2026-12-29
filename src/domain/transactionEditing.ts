import type {Transaction} from './models'
import type {InvoiceDraftItem} from './invoiceSession'

export function duplicateAsDraft(source:Transaction,now=new Date().toISOString()):Transaction {
  const copy=structuredClone(source),ids=new Map<string,string>()
  const items=copy.items.map(item=>{const id=crypto.randomUUID();if(item.id)ids.set(item.id,id);return{...item,id}})
  const editorContext=copy.editorContext?{...copy.editorContext,items:copy.editorContext.items.map(item=>({...item,id:ids.get(item.id)??crypto.randomUUID()})),smartInput:undefined}:undefined
  return{...copy,id:crypto.randomUUID(),date:now,items,editorContext,draftNumber:undefined,draft:true,pinned:false,payments:[],deletedAt:undefined,deletionReason:undefined,cancellationReason:undefined,cancelledAt:undefined,completedAt:undefined,collectedAt:undefined,status:['Sudah diambil','Dibatalkan'].includes(copy.status)?'Menunggu':copy.status,history:[{id:crypto.randomUUID(),date:now,type:'disalin',description:`Draft disalin dari ${source.id}`} ]}
}
export function changeItemPages(item:InvoiceDraftItem,pages:string):Partial<InvoiceDraftItem> {
  const wasPages=item.mode==='pages'&&Number(item.pages)>0
  const amount=wasPages?item.copies:item.sidedness==='duplex'?item.doubleQuantity:item.quantity
  return Number(pages)>0?{mode:'pages',pages,copies:amount}:{mode:'sheets',pages,copies:amount,...(item.sidedness==='duplex'?{quantity:'0',doubleQuantity:amount}:{quantity:amount,doubleQuantity:'0'})}
}
export function paymentsAfterEdit(original:Transaction|undefined,desiredPaid:number,grand:number,method:'Tunai'|'Transfer',id:string,date:string){
  if(original&&!original.draft)return structuredClone(original.payments)
  const amount=Math.max(0,Math.min(desiredPaid,grand))
  return amount>0?[{id,amount,date,method}]:[]
}
