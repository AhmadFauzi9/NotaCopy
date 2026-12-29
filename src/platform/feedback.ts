export type FeedbackTone='success'|'error'|'warning'|'info'|'pending'
export interface FeedbackItem {id:number;key?:string;tone:FeedbackTone;message:string;expiresAt?:number}
const listeners=new Set<()=>void>()
let items:FeedbackItem[]=[],nextId=0
const emit=()=>{for(const listener of listeners)listener()}
export const feedbackSnapshot=()=>items
export const subscribeFeedback=(listener:()=>void)=>{listeners.add(listener);return()=>{listeners.delete(listener)}}
export function dismissFeedback(id:number){items=items.filter(item=>item.id!==id);emit()}
export function pauseFeedback(id:number){items=items.map(item=>item.id===id?{...item,expiresAt:undefined}:item);emit()}
export function notifyFeedback(tone:FeedbackTone,message:string,key?:string){
 if(!message.trim())return 0
 const old=key?items.find(item=>item.key===key):undefined
 if(old?.tone===tone&&old.message===message)return old.id
 const duration=tone==='success'?4000:tone==='info'?5000:tone==='warning'?6000:undefined
 const item:FeedbackItem={id:old?.id??++nextId,tone,message,key,...(duration?{expiresAt:Date.now()+duration}:{})}
 items=[...items.filter(entry=>entry.id!==item.id),item].slice(-3);emit();return item.id
}
export const feedback={
 success:(message:string,key?:string)=>notifyFeedback('success',message,key),
 error:(message:string,key?:string)=>notifyFeedback('error',message,key),
 warning:(message:string,key?:string)=>notifyFeedback('warning',message,key),
 info:(message:string,key?:string)=>notifyFeedback('info',message,key),
 pending:(message:string,key?:string)=>notifyFeedback('pending',message,key),
}

// A fixed one-shot marker survives a native restore reload; never store user data/tokens here.
const restoreKey='notacopy:restore-feedback'
export function rememberRestoreFeedback(){try{sessionStorage.setItem(restoreKey,JSON.stringify({kind:'restore-success',at:Date.now()}))}catch{/* Reload feedback is best effort if WebView session storage is unavailable. */}}
export function consumeRestoreFeedback(){
 try{
  const value=sessionStorage.getItem(restoreKey);sessionStorage.removeItem(restoreKey)
  if(!value)return
  const entry=JSON.parse(value) as {kind?:unknown;at?:unknown}
  if(entry.kind==='restore-success'&&typeof entry.at==='number'&&Date.now()-entry.at>=0&&Date.now()-entry.at<120000)
   feedback.success('Data berhasil dipulihkan. Nota dan draft terbaru tetap tersimpan.','restore')
 }catch{/* Invalid/stale markers are not shown as a successful operation. */}
}
