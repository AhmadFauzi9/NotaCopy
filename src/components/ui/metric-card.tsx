import type { ComponentProps, ReactNode } from 'react'
import { AppIcon } from './app-icon'

export function MetricCard({ label, value, icon }: { label: string; value: ReactNode; icon: ComponentProps<typeof AppIcon>['name'] }) {
  return (
    <article className="panel stat-card flex flex-col justify-between">
      <div className="stat-top">
        <span>{label}</span>
        <span className="stat-icon blue"><AppIcon name={icon} /></span>
      </div>
      <strong className="stat-value">{value}</strong>
    </article>
  )
}
