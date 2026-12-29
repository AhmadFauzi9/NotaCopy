import type { ComponentProps } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils'
const variants = cva('nc-button inline-flex items-center justify-center rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none', { variants: { variant: { default: 'bg-primary text-primary-foreground hover:bg-primary-hover', outline: 'border border-border bg-surface text-foreground hover:bg-surface-hover' }, size: { compact: 'nc-button-compact', prominent: 'nc-button-prominent min-h-11 gap-2 px-4 text-sm' } }, defaultVariants: { variant: 'default', size: 'compact' } })
export function Button({ className, variant, size, asChild = false, ...props }: ComponentProps<'button'> & VariantProps<typeof variants> & { asChild?: boolean }) { const Comp = asChild ? Slot : 'button'; return <Comp data-variant={variant??'default'} className={cn(variants({ variant, size }), className)} {...props} /> }
