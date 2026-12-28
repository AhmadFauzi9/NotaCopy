import type { ComponentProps, ReactNode } from 'react'
import { AppIcon } from './app-icon'

export function MetricCard({ label, value, icon, caption, tone = 'blue' }: { label: string; value: ReactNode; icon: ComponentProps<typeof AppIcon>['name']; caption?: string; tone?: 'blue' | 'violet' | 'green' | 'orange' }) {
  return (
    <article className="stat-card panel">
      <div className="stat-top">
        <span>{label}</span>
        <span className={`stat-icon ${tone}`}><AppIcon name={icon} /></span>
      </div>
      <strong className="stat-value">{value}</strong>
      {caption && <p>{caption}</p>}
    </article>
  )
}
