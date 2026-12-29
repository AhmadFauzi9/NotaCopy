import {useEffect,useRef,useState} from 'react'
import {RefreshCw} from 'lucide-react'
import {invoiceSessionStore} from '../../repositories/InvoiceSessionRepository'
import {notifyDialog} from '../../platform/appDialog'

export function PullToRefresh({refresh}:{refresh:()=>Promise<boolean>}){
 const [distance,setDistance]=useState(0),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 const callback=useRef(refresh)
 useEffect(()=>{callback.current=refresh},[refresh])
 useEffect(()=>{
  let start:{x:number;y:number}|null=null,dy=0,running=false,timer:ReturnType<typeof setTimeout>|undefined
  const atTop=()=>window.scrollY<=0&&(document.scrollingElement?.scrollTop??0)<=0&&(document.querySelector('.main-area')?.scrollTop??0)<=0&&(document.querySelector('.main-area>main')?.scrollTop??0)<=0
  const startTouch=(event:TouchEvent)=>{
   const el=event.target instanceof Element?event.target:null
   if(running||event.touches.length!==1||!atTop()||document.querySelector('[role="dialog"],[role="alertdialog"],.preview-overlay')||el?.closest('input,textarea,select,button,a,[role="listbox"],[contenteditable="true"]'))return
   // A nested scrolling chat/list must keep its own gesture.
   for(let node=el;node&&node!==document.body;node=node.parentElement)if(!node.matches('.main-area,main')&&node.scrollHeight>node.clientHeight+2&&/(auto|scroll)/.test(getComputedStyle(node).overflowY))return
   const touch=event.touches[0]!;start={x:touch.clientX,y:touch.clientY};dy=0;setMessage('')
  }
  const move=(event:TouchEvent)=>{
   if(!start||event.touches.length!==1)return
   const touch=event.touches[0]!,y=touch.clientY-start.y,x=Math.abs(touch.clientX-start.x)
   if(y<0||x>Math.abs(y)||!atTop()){start=null;dy=0;setDistance(0);return}
   dy=Math.min(y/2,110);if(y>12){event.preventDefault();setDistance(dy)}
  }
  const end=()=>{
   const triggered=!!start&&dy>=65;start=null;dy=0;setDistance(0)
   if(!triggered||running)return
   if(invoiceSessionStore.current?.dirty||document.querySelector('[data-unsaved="true"]')){
    void notifyDialog('Simpan perubahan dahulu','Simpan atau batalkan isian yang belum selesai sebelum memuat ulang data.');return
   }
   running=true;setBusy(true)
   void callback.current().then(ok=>setMessage(ok?'Data sudah diperbarui.':'Data belum diperbarui.')).catch(()=>setMessage('Data belum diperbarui.')).finally(()=>{running=false;setBusy(false);timer=setTimeout(()=>setMessage(''),2200)})
  }
  const cancel=()=>{start=null;dy=0;setDistance(0)}
  document.addEventListener('touchstart',startTouch,{passive:true})
  document.addEventListener('touchmove',move,{passive:false})
  document.addEventListener('touchend',end);document.addEventListener('touchcancel',cancel)
  return()=>{clearTimeout(timer);document.removeEventListener('touchstart',startTouch);document.removeEventListener('touchmove',move);document.removeEventListener('touchend',end);document.removeEventListener('touchcancel',cancel)}
 },[])
 return distance>0||busy||message?<div className="pull-refresh" role="status" style={{transform:`translateX(-50%) translateY(${Math.min(distance,40)}px)`}}><RefreshCw size={18} className={busy?'animate-spin':undefined} style={!busy?{transform:`rotate(${distance*3}deg)`}:undefined}/><span className="sr-only">{busy?'Memuat data':message||'Perbarui data'}</span></div>:null
}
