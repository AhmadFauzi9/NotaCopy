import type { ComponentProps } from 'react'
import {ChevronDown,History,SlidersHorizontal} from 'lucide-react'
import { cn } from '../../lib/utils'

export function Disclosure({ title, children, className, ...props }: ComponentProps<'details'> & { title: string }) {
  return <details className={cn('ui-disclosure', className)} {...props}>
    <summary data-action={/riwayat/i.test(title)?'history':'neutral'}>{/riwayat/i.test(title)?<History size={16}/>:<SlidersHorizontal size={16}/>}<span>{title}</span><span className="ui-disclosure-chevron"><ChevronDown size={16}/></span></summary>
    {children}
  </details>
}
