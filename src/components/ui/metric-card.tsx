import type { ComponentProps, ReactNode } from 'react'
import { AppIcon } from './app-icon'

export function MetricCard({ label, value, icon }: { label: string; value: ReactNode; icon: ComponentProps<typeof AppIcon>['name'] }) {
  return <article className="panel ui-metric"><span className="ui-metric-label"><AppIcon name={icon}/>{label}</span><strong>{value}</strong></article>
}
