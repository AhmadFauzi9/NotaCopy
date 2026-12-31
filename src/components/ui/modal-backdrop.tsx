import {useActionSurfaces} from './action-surfaces-context'
import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { useRef,useLayoutEffect, type ComponentProps, type PointerEvent, type MouseEvent } from 'react'

/** Satu ketukan hanya membatalkan lapisan teratas, bukan form di belakangnya. */
function useBackdropTap(onDismiss: () => void) {
  const startedOutside = useRef(false)
  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      const layers = [...document.querySelectorAll<HTMLElement>('.preview-overlay,.dialog-overlay,.choice-select-popover,.app-action-menu')]
        .filter(element => element.getClientRects().length > 0)
      startedOutside.current = event.button === 0 && event.target === event.currentTarget && layers.at(-1) === event.currentTarget
    },
    onPointerCancel: () => { startedOutside.current = false },
    onClick: (event: MouseEvent<HTMLElement>) => {
      event.stopPropagation()
      const dismiss = startedOutside.current && event.target === event.currentTarget
      startedOutside.current = false
      if (dismiss) onDismiss()
    },
  }
}

export function ModalBackdrop({ onDismiss, ...props }: Omit<ComponentProps<'div'>, 'onClick' | 'onPointerDown' | 'onPointerCancel'> & { onDismiss: () => void }) {
  const surfaces=useActionSurfaces()
  const events = useBackdropTap(onDismiss)
  const root=useRef<HTMLDivElement>(null),dismiss=useRef(onDismiss)
  useLayoutEffect(()=>{dismiss.current=onDismiss},[onDismiss])
  useLayoutEffect(()=>{
    const previous=document.activeElement as HTMLElement|null,element=root.current
    if(!element)return
    const visible=(selector:string)=>[...element.querySelectorAll<HTMLElement>(selector)].filter(e=>e.getClientRects().length&&!e.closest('[inert]'))
    const focusable=()=>visible('button:not(:disabled),input:not(:disabled):not([type="hidden"]),textarea:not(:disabled),select:not(:disabled),a[href],summary,[tabindex="0"]')
    const first=visible('[autofocus]')[0]??focusable()[0];first?.focus({preventScroll:true})
    const keyboard=(event:globalThis.KeyboardEvent)=>{
      const layers=[...document.querySelectorAll('.preview-overlay,.dialog-overlay,.app-action-menu,.choice-select-popover')].filter(e=>e.getClientRects().length)
      if(layers.at(-1)!==element)return
      if(event.key==='Escape'){event.preventDefault();event.stopPropagation();dismiss.current();return}
      if(event.key!=='Tab')return
      const controls=focusable(),index=controls.indexOf(document.activeElement as HTMLElement)
      if(!controls.length){event.preventDefault();return}
      if(event.shiftKey&&(index<=0)){event.preventDefault();controls.at(-1)?.focus()}
      else if(!event.shiftKey&&(index<0||index===controls.length-1)){event.preventDefault();controls[0]?.focus()}
    }
    document.addEventListener('keydown',keyboard)
    return()=>{document.removeEventListener('keydown',keyboard);if(previous?.isConnected)requestAnimationFrame(()=>previous.focus({preventScroll:true}))}
  },[])
  return <div {...props} className={[props.className,surfaces?'action-surfaces':''].filter(Boolean).join(' ')} ref={root} {...events}/>
}

/** AlertDialog sengaja menonaktifkan dismiss outside; latarnya memakai jalur Batal. */
export function DialogBackdrop({ onDismiss, ...props }: ComponentProps<typeof AlertDialog.Overlay> & { onDismiss: () => void }) {
  const surfaces=useActionSurfaces()
  const events = useBackdropTap(onDismiss)
  return <AlertDialog.Overlay {...props} className={[props.className,surfaces?'action-surfaces':''].filter(Boolean).join(' ')} {...events}/>
}
