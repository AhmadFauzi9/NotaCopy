export type InvoiceResetMethod='continuous'|'daily'|'monthly'|'yearly'
export const invoiceResetOptions=[{value:'continuous',label:'Berlanjut terus'},{value:'daily',label:'Harian'},{value:'monthly',label:'Bulanan'},{value:'yearly',label:'Tahunan'}] as const
export function invoiceNumberScope(prefix:string,method:InvoiceResetMethod='continuous',date=new Date()){
 const year=String(date.getFullYear()),month=String(date.getMonth()+1).padStart(2,'0'),day=String(date.getDate()).padStart(2,'0')
 const period=method==='daily'?year+month+day:method==='monthly'?year+month:method==='yearly'?year:''
 const normalized=prefix.trim().toUpperCase()||'NC'
 return {stem:normalized+(period?'-'+period:''),key:method==='continuous'?'invoice_sequence':`invoice_sequence:${method}:${normalized}:${period}`}
}
export function invoiceNumberExample(prefix:string,method:InvoiceResetMethod='continuous',date=new Date()){
 return invoiceNumberScope(prefix,method,date).stem+'-00000001'
}
export function allocateInvoiceNumber(prefix:string,method:InvoiceResetMethod,date:Date,issued:ReadonlySet<string>,storedNext=1){
 const scope=invoiceNumberScope(prefix,method,date)
 let sequence=Math.max(1,storedNext)
 for(const number of issued){const start=scope.stem+'-';if(number.startsWith(start)){const tail=number.slice(start.length);if(/^\d+$/.test(tail)){const used=Number(tail);if(Number.isSafeInteger(used))sequence=Math.max(sequence,used+1)}}}
 if(!Number.isSafeInteger(sequence)||sequence>=Number.MAX_SAFE_INTEGER)throw new Error('Nomor nota mencapai batas maksimum.')
 return {number:scope.stem+'-'+String(sequence).padStart(8,'0'),next:sequence+1,key:scope.key}
}
