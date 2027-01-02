import {useActionSurfaces} from './action-surfaces-context'
import {DialogBackdrop} from './modal-backdrop'
import {useBackLayer} from './useBackLayer'
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type AriaAttributes, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { Check, ChevronDown, Info, X } from 'lucide-react'
export interface ChoiceOption {value:string;label:string;description?:string;disabled?:boolean}

/** Dimensi kertas menjadi informasi sekunder, dengan nama dan nilai pilihan tetap. */
function ChoiceLabel({text}:{text:string}) {
 const parts=text.match(/^(.*?) (?:\u2014 |\()((?:.*(?:mm|cm)|ukuran belum ditentukan|sesuai pengaturan))\)?$/)
 return parts?<>{parts[1]} <span className="paper-option-dimensions">({parts[2]})</span></>:<>{text}</>
}

function useIsMobile() {
 const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches)
 useEffect(() => {
  const mql = window.matchMedia('(max-width: 640px)')
  const onChange = () => setMobile(mql.matches)
  mql.addEventListener('change', onChange)
  return () => mql.removeEventListener('change', onChange)
 }, [])
 return mobile
}

function handleListboxKeyDown(event: KeyboardEvent<HTMLDivElement>) {
 const buttons=[...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]:not(:disabled)')]
 const index=buttons.indexOf(document.activeElement as HTMLButtonElement)
 if(event.key.length===1&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&/\S/.test(event.key)){
  const ordered=[...buttons.slice(index+1),...buttons.slice(0,index+1)]
  const match=ordered.find(button=>button.textContent?.trim().toLocaleLowerCase('id-ID').startsWith(event.key.toLocaleLowerCase('id-ID')))
  if(match){event.preventDefault();match.focus()}
  return
 }
 if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return
 const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length
 event.preventDefault();buttons[next]?.focus()
}

/** Pilihan aplikasi: modal di ponsel, dropdown inline di tablet/desktop. */
export function ChoiceSelect({label,description,value,options,onValueChange,disabled=false,triggerId,triggerClassName,triggerStyle,describedBy,invalid,required}:{label:string;description?:string;value:string;options:ChoiceOption[];onValueChange:(value:string)=>void;disabled?:boolean;triggerId?:string;triggerClassName?:string;triggerStyle?:CSSProperties;describedBy?:string;invalid?:AriaAttributes['aria-invalid'];required?:boolean}) {
 const surfaces=useActionSurfaces()
 const [open,setOpen]=useState(false),id=useId(),isMobile=useIsMobile()
 const triggerRef=useRef<HTMLButtonElement>(null),menuRef=useRef<HTMLDivElement>(null)
 const [coords,setCoords]=useState<{top?:number;bottom?:number;left?:number;right?:number;minWidth:number;maxHeight:number}|null>(null)

 useLayoutEffect(() => {
  if (isMobile || !open || !triggerRef.current) return
  const update = () => {
   const anchor = triggerRef.current?.closest('.period-select') ?? triggerRef.current
   const rect = anchor?.getBoundingClientRect()
   if (!rect) return
   const spaceBelow = window.innerHeight - rect.bottom - 12
   const spaceAbove = rect.top - 12
   const openUp = spaceBelow < 180 && spaceAbove > spaceBelow
   const vw = document.documentElement.clientWidth
   const isPeriodSelect = anchor !== triggerRef.current
   const minW = isPeriodSelect ? rect.width : Math.max(rect.width, 160)
   const alignRight = !isPeriodSelect && rect.left + minW > vw - 8
   setCoords({
    top: openUp ? undefined : rect.bottom + 2,
    bottom: openUp ? window.innerHeight - rect.top + 2 : undefined,
    left: alignRight ? undefined : Math.max(8, rect.left),
    right: alignRight ? Math.max(8, vw - rect.right) : undefined,
    minWidth: minW,
    maxHeight: Math.min(280, Math.max(120, openUp ? spaceAbove : spaceBelow)),
   })
  }
  const onScroll = (event: Event) => {
   if (event.target && menuRef.current?.contains(event.target as Node)) return
   setOpen(false)
  }
  update()
  window.addEventListener('resize', update)
  window.addEventListener('scroll', onScroll, true)
  return () => {
   window.removeEventListener('resize', update)
   window.removeEventListener('scroll', onScroll, true)
  }
 }, [isMobile, open])

 useEffect(() => {
  if (isMobile || !open) return
  const timer = window.setTimeout(() => {
   const list = menuRef.current
   ;(list?.querySelector<HTMLButtonElement>('[role="option"][aria-selected="true"]:not(:disabled)') ?? list?.querySelector<HTMLButtonElement>('[role="option"]:not(:disabled)'))?.focus()
  }, 0)
  const onPointerDown = (event: PointerEvent) => {
   const target = event.target as Node
   if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return
   setOpen(false)
  }
  const onKeyDown = (event: globalThis.KeyboardEvent) => {
   if (event.key === 'Escape') {
    event.preventDefault()
    setOpen(false)
    triggerRef.current?.focus()
   }
  }
  document.addEventListener('pointerdown', onPointerDown)
  document.addEventListener('keydown', onKeyDown)
  return () => {
   window.clearTimeout(timer)
   document.removeEventListener('pointerdown', onPointerDown)
   document.removeEventListener('keydown', onKeyDown)
  }
 }, [isMobile, open])

 const triggerButton = (
  <button data-action="neutral"
   ref={triggerRef}
   type="button"
   id={triggerId}
   className={`choice-select-trigger ${triggerClassName??''}`}
   style={triggerStyle}
   role="combobox"
   aria-label={label}
   aria-expanded={open}
   aria-controls={id}
   aria-haspopup="listbox"
   aria-describedby={describedBy}
   aria-invalid={invalid}
   aria-required={required}
   disabled={disabled}
   onClick={() => { if (!isMobile) setOpen(prev => !prev) }}
   onKeyDown={event=>{if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();setOpen(true)}}}
  >
   <span><ChoiceLabel text={options.find(o=>o.value===value)?.label??'Pilih'}/></span>
   <ChevronDown size={16} aria-hidden="true"/>
  </button>
 )

 useBackLayer(open,()=>setOpen(false))
 const optionItems = (
  <>
   {options.map(option=><button data-action="neutral" type="button" role="option" aria-selected={option.value===value} disabled={option.disabled} key={option.value} onClick={()=>{onValueChange(option.value);setOpen(false);if(!isMobile)triggerRef.current?.focus()}}><span><strong><ChoiceLabel text={option.label}/></strong>{option.description&&<small>{option.description}</small>}</span>{option.value===value&&<Check size={17} aria-hidden="true"/>}</button>)}
   {!options.length&&<p className="settings-help">Belum ada pilihan tersedia.</p>}
  </>
 )

 if (isMobile) {
  return <AlertDialog.Root open={open} onOpenChange={setOpen}>
   <AlertDialog.Trigger asChild>{triggerButton}</AlertDialog.Trigger>
   <AlertDialog.Portal><DialogBackdrop className="dialog-overlay choice-select-overlay" onDismiss={()=>setOpen(false)}/><AlertDialog.Content className={`dialog-content choice-select-dialog ${surfaces?'action-surfaces':''}`} onKeyDown={event=>{event.stopPropagation();if(event.key==='Escape'){event.preventDefault();setOpen(false)}}} onOpenAutoFocus={event=>{event.preventDefault();const list=document.getElementById(id);(list?.querySelector<HTMLButtonElement>('[role="option"][aria-selected="true"]:not(:disabled)')??list?.querySelector<HTMLButtonElement>('[role="option"]:not(:disabled)')??list?.closest('[role="alertdialog"]')?.querySelector<HTMLButtonElement>('[aria-label="Tutup pilihan"]'))?.focus()}}>
    <div className="choice-select-heading"><AlertDialog.Title>{label}</AlertDialog.Title><AlertDialog.Cancel asChild><button data-action="neutral" type="button" className="icon-button" aria-label="Tutup pilihan"><X size={18}/></button></AlertDialog.Cancel></div>
    {description
      ? <AlertDialog.Description className="field-feedback field-feedback-info choice-select-description"><Info size={15} aria-hidden="true"/><span>{description}</span></AlertDialog.Description>
      : <AlertDialog.Description className="sr-only">Pilih salah satu pilihan berikut.</AlertDialog.Description>}
    <div id={id} role="listbox" aria-label={label} className="choice-select-options" onKeyDown={handleListboxKeyDown}>{optionItems}</div>
   </AlertDialog.Content></AlertDialog.Portal>
  </AlertDialog.Root>
 }

 return (
  <>
   {triggerButton}
   {open && coords && createPortal(
    <div
     ref={menuRef}
     id={id}
     role="listbox"
     aria-label={label}
     aria-describedby={description?`${id}-description`:undefined}
     className={`choice-select-options choice-select-popover ${surfaces?'action-surfaces':''}`}
     style={{
      position: 'fixed',
      top: coords.top,
      bottom: coords.bottom,
      left: coords.left,
      right: coords.right,
      minWidth: coords.minWidth,
      width: coords.minWidth,
      maxWidth: 'min(360px, calc(100vw - 16px))',
      maxHeight: coords.maxHeight,
      overflowY: 'auto',
      zIndex: 90,
      background: '#fff',
      border: '1px solid #d5dee9',
      borderRadius: 8,
      padding: 3,
      boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
     }}
     onKeyDown={handleListboxKeyDown}
    >
     {description&&<p id={`${id}-description`} className="field-feedback field-feedback-info choice-select-description"><Info size={15} aria-hidden="true"/><span>{description}</span></p>}
     {optionItems}
    </div>,
    document.body,
   )}
  </>
 )
}
