import {Children,isValidElement,Fragment,type ReactNode,type ComponentProps} from 'react'
import {BadgeCheck,Wallet,Save,Printer,FileText,Pencil,Download,Share2,History,Trash2,X} from 'lucide-react'
import {actionIntent,type ActionIntent} from './action-intent'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils'
const variants = cva('nc-button inline-flex items-center justify-center rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none', { variants: { variant: { default: 'bg-primary text-primary-foreground hover:bg-primary-hover', outline: 'border border-border bg-surface text-foreground hover:bg-surface-hover' }, size: { compact: 'nc-button-compact', prominent: 'nc-button-prominent min-h-11 gap-2 px-4 text-sm' } }, defaultVariants: { variant: 'default', size: 'compact' } })
function textOf(children:ReactNode):string{return Children.toArray(children).map(child=>typeof child==='string'||typeof child==='number'?String(child):isValidElement<{children?:ReactNode}>(child)?textOf(child.props.children):'').join(' ')}
export function Button({ className, variant, size, asChild = false, intent, emphasis, children, ...props }: ComponentProps<'button'> & VariantProps<typeof variants> & { asChild?: boolean;intent?:ActionIntent;emphasis?:'primary'|'secondary' }) {
 const Comp=asChild?Slot:'button',label=textOf(children),kind=intent??actionIntent(props['aria-label']??label)
 const appearance=variant??(intent&&emphasis!=='primary'?'outline':'default')
 const iconOnly=!label.trim(),parts=Children.toArray(children)
 const Icon=/^lunas$/i.test(label.trim())?BadgeCheck:kind==='payment'?Wallet:/bagikan/i.test(label)?Share2:/pdf|unduh|ekspor/i.test(label)?Download:/simpan|cadangkan|backup sekarang/i.test(label)?Save:/cetak/i.test(label)?Printer:kind==='edit'?Pencil:kind==='information'?FileText:kind==='history'?History:kind==='destructive'?Trash2:/^batal$/i.test(label.trim())?X:null
 const existingIcon=parts.findIndex(child=>isValidElement(child)&&child.type!==Fragment&&typeof child.type!=='string')
 const content=asChild||iconOnly||!Icon?children:existingIcon<0?<><Icon size={16} aria-hidden="true"/>{children}</>:parts.map((child,index)=>index===existingIcon?<Icon key="action-icon" size={16} aria-hidden="true"/>:child)
 return <Comp data-variant={appearance} data-action={kind} data-emphasis={emphasis??(appearance!=='outline'&&['save','payment'].includes(kind)?'primary':'secondary')} className={cn(variants({ variant:appearance, size }), className)} title={props.title??(iconOnly?props['aria-label']:undefined)} aria-busy={props['aria-busy']??(/menyimpan|memuat|memproses|menghubungkan/i.test(label)&&props.disabled?true:undefined)} {...props}>{content}</Comp>
}
