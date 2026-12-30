import {useLayoutEffect,type RefObject} from 'react'
import {visibleViewport,viewportObstructions} from '../../lib/viewportGeometry'

/** One geometry source for pages, fixed actions, focus and portalled dialogs. No storage access. */
export function useViewportLayout(areaRef:RefObject<HTMLDivElement|null>){
 useLayoutEffect(()=>{
  const area=areaRef.current
  if(!area)return
  const root=document.documentElement,previous=new Map<string,string>(),values=new Map<string,string>()
  let frame=0,focusFrame=0,reveal=false,disposed=false
  const observed=new Set<Element>()
  const set=(name:string,value:string)=>{
   if(values.get(name)===value)return false
   if(!previous.has(name))previous.set(name,root.style.getPropertyValue(name))
   values.set(name,value);root.style.setProperty(name,value);return true
  }
  const boxes=(selector:string,position:'bottom'|'top')=>[...document.querySelectorAll<HTMLElement>(selector)].filter(el=>{
   const style=getComputedStyle(el),r=el.getBoundingClientRect()
   return style.display!=='none'&&style.visibility!=='hidden'&&r.height>0&&(style.position==='fixed'||position==='top'&&style.position==='sticky')
  })
  const revealFocused=()=>{
   const active=document.activeElement
   if(!(active instanceof HTMLElement)||!active.matches('input,textarea,select,[role="combobox"],[contenteditable="true"],:is(button,a,[tabindex]):focus-visible')||active.closest('[role="menu"],[role="listbox"]'))return
   if(document.querySelector('.preview-overlay,[role="dialog"],[role="alertdialog"]')&&!active.closest('.preview-overlay,[role="dialog"],[role="alertdialog"]'))return
   const viewport=visibleViewport(innerHeight,visualViewport)
   const dialog=active.closest<HTMLElement>('.preview-paper,.dialog-content,[role="dialog"],[role="alertdialog"]')
   const inOverlay=!!active.closest('.preview-overlay,.dialog-overlay')||!!dialog
   const safe=viewportObstructions(innerHeight,viewport,inOverlay?[]:boxes('.bottom-nav,.invoice-mobile-actions,[data-fixed-bottom]','bottom').map(el=>el.getBoundingClientRect()),inOverlay?[]:boxes('.topbar,[data-fixed-top]','top').map(el=>el.getBoundingClientRect()))
   let top=safe.top+8,bottom=safe.bottom-8
   if(dialog){const r=dialog.getBoundingClientRect();top=Math.max(top,r.top+8);bottom=Math.min(bottom,r.bottom-8);const header=dialog.querySelector<HTMLElement>('.checkout-header,[data-sticky-header]');if(header&&getComputedStyle(header).position==='sticky')top=Math.max(top,header.getBoundingClientRect().bottom+8)}
   const r=active.getBoundingClientRect()
   if(r.height<=0||bottom<=top||r.top>=top&&r.bottom<=bottom)return
   active.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
  }
  const resize=new ResizeObserver(()=>schedule())
  const measure=()=>{
   frame=0;if(disposed)return
   const nav=boxes('.bottom-nav','bottom')[0]
   let changed=set('--bottom-nav-height',`${nav?Math.ceil(nav.getBoundingClientRect().height):0}px`)
   // Read actions after publishing nav height: their offset depends on it.
   const bottom=boxes('.bottom-nav,.invoice-mobile-actions,[data-fixed-bottom]','bottom'),top=boxes('.topbar,[data-fixed-top]','top')
   const needed=new Set<Element>([area,...bottom,...top])
   for(const el of observed)if(!needed.has(el)){resize.unobserve(el);observed.delete(el)}
   for(const el of needed)if(!observed.has(el)){observed.add(el);resize.observe(el)}
   const viewport=visibleViewport(innerHeight,visualViewport)
   const safe=viewportObstructions(innerHeight,viewport,bottom.map(el=>el.getBoundingClientRect()),top.map(el=>el.getBoundingClientRect()))
   for(const [key,value]of Object.entries({'--fixed-bottom-space':safe.bottomSpace,'--fixed-top-space':safe.topSpace,'--app-viewport-height':viewport.height,'--app-viewport-top':viewport.top}))changed=set(key,`${value}px`)||changed
   const reduced=viewport.height<innerHeight-1
   if(root.hasAttribute('data-reduced-viewport')!==reduced)root.toggleAttribute('data-reduced-viewport',reduced)
   if(reveal||changed){reveal=false;cancelAnimationFrame(focusFrame);focusFrame=requestAnimationFrame(revealFocused)}
  }
  function schedule(focus=false){if(disposed)return;reveal||=focus;if(!frame)frame=requestAnimationFrame(measure)}
  const changed=()=>schedule(true)
  const mutation=new MutationObserver(()=>schedule())
  mutation.observe(document.getElementById('root')??area,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden']})
  window.addEventListener('resize',changed);window.addEventListener('orientationchange',changed)
  visualViewport?.addEventListener('resize',changed);visualViewport?.addEventListener('scroll',changed)
  document.addEventListener('focusin',changed)
  measure()
  return()=>{disposed=true;cancelAnimationFrame(frame);cancelAnimationFrame(focusFrame);resize.disconnect();mutation.disconnect();window.removeEventListener('resize',changed);window.removeEventListener('orientationchange',changed);visualViewport?.removeEventListener('resize',changed);visualViewport?.removeEventListener('scroll',changed);document.removeEventListener('focusin',changed);root.removeAttribute('data-reduced-viewport');for(const [key,value]of previous){if(value)root.style.setProperty(key,value);else root.style.removeProperty(key)}}
 },[areaRef])
}
