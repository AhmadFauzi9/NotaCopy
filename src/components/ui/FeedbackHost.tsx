import {useEffect,useSyncExternalStore} from 'react'
import {CircleCheck,CircleAlert,Info,LoaderCircle,TriangleAlert,X} from 'lucide-react'
import {consumeRestoreFeedback,dismissFeedback,feedbackSnapshot,pauseFeedback,subscribeFeedback,type FeedbackItem} from '../../platform/feedback'
const titles={success:'Berhasil',error:'Belum berhasil',warning:'Perhatian',info:'Informasi',pending:'Sedang diproses'}
function FeedbackNotice({item}:{item:FeedbackItem}){
 useEffect(()=>{
  if(item.expiresAt===undefined)return
  const timer=setTimeout(()=>dismissFeedback(item.id),Math.max(0,item.expiresAt-Date.now()))
  return()=>clearTimeout(timer)
 },[item.id,item.expiresAt])
 const Icon=item.tone==='success'?CircleCheck:item.tone==='error'?CircleAlert:item.tone==='warning'?TriangleAlert:item.tone==='pending'?LoaderCircle:Info
 return <article className={`app-feedback app-feedback-${item.tone}`} role={item.tone==='error'||item.tone==='warning'?'alert':'status'} onMouseEnter={()=>pauseFeedback(item.id)} onFocusCapture={()=>pauseFeedback(item.id)}>
  <Icon size={19} className={item.tone==='pending'?'animate-spin':undefined} aria-hidden="true"/>
  <div><strong>{titles[item.tone]}</strong><p>{item.message}</p></div>
  <button type="button" aria-label={`Tutup pemberitahuan ${titles[item.tone]}`} onClick={()=>dismissFeedback(item.id)}><X size={16}/></button>
 </article>
}
export function FeedbackHost(){
 const items=useSyncExternalStore(subscribeFeedback,feedbackSnapshot)
 useEffect(()=>consumeRestoreFeedback(),[])
 return <aside className="app-feedback-host" aria-label="Pemberitahuan">{items.map(item=><FeedbackNotice key={item.id} item={item}/>)}</aside>
}
