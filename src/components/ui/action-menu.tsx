import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { EllipsisVertical } from 'lucide-react'

export interface ActionMenuItem { label: string; icon: ReactNode; action: () => void; danger?: boolean; separator?: boolean }
export function ActionMenu({ label, items }: { label: string; items: ActionMenuItem[] }) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!open || !trigger.current || !panel.current) return
    const viewport = window.visualViewport
    const top = viewport?.offsetTop ?? 0
    const left = viewport?.offsetLeft ?? 0
    const width = viewport?.width ?? innerWidth
    const bottomNav = document.querySelector('.bottom-nav')?.getBoundingClientRect().height ?? 0
    const bottom = top + (viewport?.height ?? innerHeight) - bottomNav - 8
    const anchor = trigger.current.getBoundingClientRect()
    const element = panel.current
    element.style.maxHeight = `${Math.max(100, bottom - top - 16)}px`
    element.style.width = `${Math.min(element.offsetWidth, width - 16)}px`
    element.style.left = `${Math.max(left + 8, Math.min(anchor.right - element.offsetWidth, left + width - element.offsetWidth - 8))}px`
    element.style.top = `${Math.max(top + 8, Math.min(anchor.bottom + 4, bottom - element.offsetHeight))}px`
    element.querySelector<HTMLButtonElement>('[role=menuitem]')?.focus({ preventScroll: true })
  }, [open])
  useEffect(() => {
    if (!open) return
    const close = (event: Event) => {
      const target = event.target as Node | null
      if (!panel.current?.contains(target) && !trigger.current?.contains(target)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); setOpen(false); trigger.current?.focus({ preventScroll: true }) } }
    const resize = () => setOpen(false)
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', escape)
    window.addEventListener('resize', resize)
    window.visualViewport?.addEventListener('resize', resize)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', escape); window.removeEventListener('resize', resize); window.visualViewport?.removeEventListener('resize', resize) }
  }, [open])
  return <><button type="button" ref={trigger} className="transaction-menu-trigger" aria-label={label} title="Tindakan nota" aria-haspopup="menu" aria-expanded={open} onClick={e => { e.stopPropagation(); setOpen(!open) }}><EllipsisVertical size={20}/></button>
    {open && createPortal(<div ref={panel} className="app-action-menu" role="menu" aria-label="Tindakan nota" onClick={e => e.stopPropagation()} onKeyDown={e => {
      const buttons = [...(panel.current?.querySelectorAll<HTMLButtonElement>('[role=menuitem]') ?? [])]
      const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
      if (['ArrowDown','ArrowUp','Home','End'].includes(e.key)) {
        e.preventDefault()
        const next = e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1 : (index + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
        buttons[next]?.focus({ preventScroll: true })
      }
      if (e.key === 'Tab') setOpen(false)
    }}>{items.map(item => <div key={item.label}>{item.separator && <hr role="separator"/>}<button type="button" role="menuitem" className={item.danger ? 'danger' : undefined} onClick={() => { setOpen(false); item.action() }}>{item.icon}<span>{item.label}</span></button></div>)}</div>, document.body)}
  </>
}
