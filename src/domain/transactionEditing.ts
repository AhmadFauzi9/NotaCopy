import type {Transaction} from './models'
import type {InvoiceDraftItem} from './invoiceSession'
import {paid} from './calculations'

export function duplicateAsDraft(source:Transaction,now=new Date().toISOString()):Transaction {
  const copy=structuredClone(source),ids=new Map<string,string>()
  const items=copy.items.map(item=>{const id=crypto.randomUUID();if(item.id)ids.set(item.id,id);return{...item,id}})
  const editorContext=copy.editorContext?{...copy.editorContext,items:copy.editorContext.items.map(item=>({...item,id:ids.get(item.id)??crypto.randomUUID()})),smartInput:undefined}:undefined
  return{...copy,id:crypto.randomUUID(),date:now,items,editorContext,draft:true,pinned:false,payments:[],deletedAt:undefined,deletionReason:undefined,completedAt:undefined,collectedAt:undefined,status:'Selesai',history:[{id:crypto.randomUUID(),date:now,type:'disalin',description:`Draft disalin dari ${source.id}`} ]}
}
export function changeItemPages(item:InvoiceDraftItem,pages:string):Partial<InvoiceDraftItem> {
  const wasPages=item.mode==='pages'&&Number(item.pages)>0
  const amount=wasPages?item.copies:item.sidedness==='duplex'?item.doubleQuantity:item.quantity
  return Number(pages)>0?{mode:'pages',pages,copies:amount}:{mode:'sheets',pages,copies:amount,...(item.sidedness==='duplex'?{quantity:'0',doubleQuantity:amount}:{quantity:amount,doubleQuantity:'0'})}
}
export function paymentsAfterEdit(original:Transaction|undefined,desiredPaid:number,grand:number,method:'Tunai'|'Transfer',id:string,date:string){
  const existing=original&&!original.draft?original.payments:[]
  const amount=Math.max(0,Math.min(desiredPaid,grand)- (original&&!original.draft?paid(original):0))
  return amount>0?[...existing,{id,amount,date,method}]:[...existing]
}
