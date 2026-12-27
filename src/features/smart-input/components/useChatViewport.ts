import { useLayoutEffect, type RefObject } from 'react'

/** Tinggi ruang chat mengikuti WebView/visual viewport, termasuk saat IME terbuka. */
export function useChatViewport(active: boolean, ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    if (!active || !ref.current) return
    const element = ref.current
    let frame = 0
    const measure = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const viewport = window.visualViewport
        const bottom = (viewport?.height ?? innerHeight) + (viewport?.offsetTop ?? 0)
        const nav = document.querySelector('.bottom-nav')?.getBoundingClientRect().height ?? 0
        element.style.setProperty('--chat-height', `${Math.max(160,Math.floor(bottom - element.getBoundingClientRect().top - nav - 10))}px`)
      })
    }
    const observer = new ResizeObserver(measure)
    if (element.parentElement) observer.observe(element.parentElement)
    window.addEventListener('resize',measure)
    window.visualViewport?.addEventListener('resize',measure)
    window.visualViewport?.addEventListener('scroll',measure)
    document.addEventListener('focusin',measure)
    document.addEventListener('focusout',measure)
    measure()
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('resize',measure); window.visualViewport?.removeEventListener('resize',measure); window.visualViewport?.removeEventListener('scroll',measure); document.removeEventListener('focusin',measure); document.removeEventListener('focusout',measure); element.style.removeProperty('--chat-height') }
  },[active,ref])
}
