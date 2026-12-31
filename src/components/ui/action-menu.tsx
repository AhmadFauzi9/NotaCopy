import {useActionSurfaces} from './action-surfaces-context'
import {useBackLayer} from './useBackLayer'
import {actionIntent,type ActionIntent} from './action-intent'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { EllipsisVertical } from 'lucide-react'

export interface ActionMenuItem { label: string; icon: ReactNode; action: () => void; intent?:ActionIntent; danger?: boolean; separator?: boolean; className?: string }
export function ActionMenu({ label, items, menuClassName='' }: { label: string; items: ActionMenuItem[]; menuClassName?:string }) {
  const surfaces=useActionSurfaces()
  const [open, setOpen] = useState(false)
  useBackLayer(open,()=>setOpen(false))
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const positionPanel = () => {
    if (!trigger.current || !panel.current) return false
    const viewport = window.visualViewport
    const top = viewport?.offsetTop ?? 0
    const left = viewport?.offsetLeft ?? 0
    const width = viewport?.width ?? innerWidth
    const bottomNav = document.querySelector('.bottom-nav')?.getBoundingClientRect().height ?? 0
    const bottom = top + (viewport?.height ?? innerHeight) - bottomNav - 8
    const anchor = trigger.current.getBoundingClientRect()
    if (anchor.bottom < top + 4 || anchor.top > bottom) {
      setOpen(false)
      return false
    }
    const element = panel.current
    element.style.maxHeight = `${Math.max(100, bottom - top - 16)}px`
    element.style.width = `${Math.min(element.offsetWidth, width - 16)}px`
    element.style.left = `${Math.max(left + 8, Math.min(anchor.right - element.offsetWidth, left + width - element.offsetWidth - 8))}px`
    const openUp = anchor.bottom + 4 + element.offsetHeight > bottom && anchor.top - top > bottom - anchor.bottom
    const preferredTop = openUp ? anchor.top - 4 - element.offsetHeight : anchor.bottom + 4
    element.style.top = `${Math.max(top + 8, Math.min(preferredTop, bottom - element.offsetHeight))}px`
    return true
  }
  useLayoutEffect(() => {
    if (!open || !positionPanel()) return
    panel.current?.querySelector<HTMLButtonElement>('[role=menuitem]')?.focus({ preventScroll: true })
  }, [open])
  useEffect(() => {
    if (!open) return
    const close = (event: Event) => {
      const target = event.target as Node | null
      if (!panel.current?.contains(target) && !trigger.current?.contains(target)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); setOpen(false); trigger.current?.focus({ preventScroll: true }) } }
    const resize = () => setOpen(false)
    const onScroll = (event: Event) => {
      const target = event.target as Node | null
      if (target && panel.current?.contains(target)) return
      // Ikuti pemicu yang masih terlihat; scroll otomatis saat tap tidak menutup menu baru.
      positionPanel()
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', escape)
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', onScroll, true)
    window.visualViewport?.addEventListener('resize', resize)
    window.visualViewport?.addEventListener('scroll', onScroll)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', escape)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll, true)
      window.visualViewport?.removeEventListener('resize', resize)
      window.visualViewport?.removeEventListener('scroll', onScroll)
    }
  }, [open])
  return <><button data-action="neutral" type="button" ref={trigger} className="transaction-menu-trigger" aria-label={label} title="Tindakan nota" aria-haspopup="menu" aria-expanded={open} onClick={e => { e.stopPropagation(); setOpen(!open) }}><EllipsisVertical size={20}/></button>
    {open && createPortal(<div ref={panel} className={`app-action-menu ${surfaces?'action-surfaces':''} ${menuClassName}`} role="menu" aria-label="Tindakan nota" onClick={e => e.stopPropagation()} onKeyDown={e => {
      const buttons = [...(panel.current?.querySelectorAll<HTMLButtonElement>('[role=menuitem]') ?? [])]
      const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
      if (['ArrowDown','ArrowUp','Home','End'].includes(e.key)) {
        e.preventDefault()
        const next = e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1 : (index + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
        buttons[next]?.focus({ preventScroll: true })
      }
      if (e.key === 'Tab') setOpen(false)
    }}>{items.map(item => <div key={item.label} className={item.className}>{item.separator && <hr role="separator"/>}<button data-action={item.intent??(item.danger?'destructive':actionIntent(item.label))} type="button" role="menuitem" className={item.danger ? 'danger' : undefined} onClick={() => { setOpen(false); item.action() }}>{item.icon}<span>{item.label}</span></button></div>)}</div>, document.body)}
  </>
}
