import type { ComponentProps } from 'react'
import { AppIcon } from './app-icon'
import { cn } from '../../lib/utils'

export function Disclosure({ title, children, className, ...props }: ComponentProps<'details'> & { title: string }) {
  return <details className={cn('ui-disclosure', className)} {...props}>
    <summary><AppIcon name="filter"/><span>{title}</span><span className="ui-disclosure-chevron"><AppIcon name="chevron"/></span></summary>
    {children}
  </details>
}
