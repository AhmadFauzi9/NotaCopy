import {useEffect,useState,useSyncExternalStore} from 'react'
import {CircleCheck,CircleAlert,Info,LoaderCircle,TriangleAlert,X} from 'lucide-react'
import {consumeRestoreFeedback,dismissFeedback,feedbackSnapshot,subscribeFeedback,type FeedbackItem} from '../../platform/feedback'
const titles={success:'Berhasil',error:'Belum berhasil',warning:'Perhatian',info:'Informasi',pending:'Sedang diproses'}
const EXIT_ANIMATION_MS=220
function FeedbackNotice({item}:{item:FeedbackItem}){
 const signature=`${item.tone}:${item.message}`
 const [leavingFor,setLeavingFor]=useState<string|null>(null)
 const [hovered,setHovered]=useState(false)
 const leaving=leavingFor===signature
 useEffect(()=>{
  if(item.expiresAt===undefined||leaving||hovered)return
  const remaining=Math.max(1200,item.expiresAt-Date.now())
  const timer=setTimeout(()=>setLeavingFor(signature),remaining)
  return()=>clearTimeout(timer)
 },[item.expiresAt,leaving,hovered,signature])
 useEffect(()=>{
  if(!leaving)return
  const timer=setTimeout(()=>dismissFeedback(item.id),EXIT_ANIMATION_MS)
  return()=>clearTimeout(timer)
 },[item.id,leaving])
 const Icon=item.tone==='success'?CircleCheck:item.tone==='error'?CircleAlert:item.tone==='warning'?TriangleAlert:item.tone==='pending'?LoaderCircle:Info
 return <article className={`app-feedback app-feedback-${item.tone}${leaving?' is-leaving':''}`} role={item.tone==='error'||item.tone==='warning'?'alert':'status'} onMouseEnter={()=>{if(!leaving)setHovered(true)}} onMouseLeave={()=>setHovered(false)} onFocusCapture={()=>{if(!leaving)setHovered(true)}} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setHovered(false)}}>
  <span className="app-feedback-icon" aria-hidden="true"><Icon size={18} className={item.tone==='pending'?'animate-spin':undefined}/></span>
  <div><strong>{titles[item.tone]}</strong><p>{item.message}</p></div>
  <button data-action="neutral" type="button" aria-label={`Tutup pemberitahuan ${titles[item.tone]}`} onClick={()=>setLeavingFor(signature)}><X size={16}/></button>
 </article>
}
export function FeedbackHost(){
 const items=useSyncExternalStore(subscribeFeedback,feedbackSnapshot)
 useEffect(()=>consumeRestoreFeedback(),[])
 return <aside className="app-feedback-host" aria-label="Pemberitahuan">{items.map(item=><FeedbackNotice key={item.id} item={item}/>)}</aside>
}
