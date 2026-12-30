import {useEffect,useLayoutEffect,useRef} from 'react'
import {useLocation,useNavigate} from 'react-router-dom'
import {registerInvoiceBackGuard} from '../../platform/invoiceNavigationGuard'
import {registerWindowCloseGuard} from '../../platform/windowCloseGuard'
import {isAndroidNative} from '../../platform/receiptActions'
import {feedback} from '../../platform/feedback'

/** Pakai jalur konfirmasi editor existing, tanpa menyimpan draft ke storage. */
export function useServiceDraftNavigation(dirty:boolean,native:boolean,saving:()=>boolean,discard:()=>Promise<boolean>,active=true){
 const navigate=useNavigate(),location=useLocation()
 const state=useRef({dirty,saving,discard})
 useLayoutEffect(()=>{state.current={dirty,saving,discard}},[dirty,saving,discard])
 useEffect(()=>{
  if(!active)return
  let asking=false,restoring=false,disposed=false,closeCleanup:(()=>void)|undefined
  const leave=async()=>{
   if(asking)return false
   asking=true
   try{return await state.current.discard()}finally{asking=false}
  }
  const click=(event:MouseEvent)=>{
   if(!state.current.dirty&&!state.current.saving())return
   if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
   const target=event.target as Element|null
   const link=target?.closest<HTMLAnchorElement>('a[href]')
   const button=target?.closest<HTMLButtonElement>('.settings-navigation button,.settings-mobile-back,.settings-content-heading > button')
   if(!link&&!button)return
   if(link&&(link.target==='_blank'||link.download||link.href===window.location.href))return
   event.preventDefault();event.stopImmediatePropagation()
   void leave().then(allowed=>{
    if(!allowed||disposed)return
    if(button)requestAnimationFrame(()=>{if(!disposed)button.click()})
    else if(link){const url=new URL(link.href);if(url.origin===window.location.origin)navigate(url.pathname+url.search+url.hash);else window.location.assign(url.href)}
   })
  }
  const unload=(event:BeforeUnloadEvent)=>{if(state.current.dirty||state.current.saving()){event.preventDefault();event.returnValue=''}}
  const entryIndex:unknown=window.history.state?.idx
  const unBack=registerInvoiceBackGuard(event=>{
   if(restoring){restoring=false;return}
   if(!state.current.dirty&&!state.current.saving())return
   event.stopImmediatePropagation()
   const nextIndex:unknown=event.state?.idx,destination=window.location.pathname+window.location.search+window.location.hash
   const delta=typeof entryIndex==='number'&&typeof nextIndex==='number'?entryIndex-nextIndex:0
   if(delta){restoring=true;window.history.go(delta)}else window.history.replaceState(window.history.state,'',location.pathname+location.search+location.hash)
   void leave().then(allowed=>{if(!allowed||disposed)return;if(delta)window.history.go(-delta);else navigate(destination,{replace:true})})
  })
  document.addEventListener('click',click,true)
  if(!native)window.addEventListener('beforeunload',unload)
  if(native&&!isAndroidNative(native))void import('@tauri-apps/api/window').then(async({getCurrentWindow})=>{
   if(disposed)return
   const cleanup=await registerWindowCloseGuard(getCurrentWindow(),leave,()=>feedback.error('Belum dapat menutup aplikasi. Simpan atau batalkan perubahan layanan terlebih dahulu.','service-close'))
   if(disposed)cleanup();else closeCleanup=cleanup
  }).catch(()=>feedback.warning('Konfirmasi tutup belum tersedia. Simpan atau batalkan perubahan layanan sebelum menutup aplikasi.','service-close'))
  return()=>{disposed=true;unBack();closeCleanup?.();document.removeEventListener('click',click,true);window.removeEventListener('beforeunload',unload)}
 },[active,native,navigate,location.pathname,location.search,location.hash])
}
