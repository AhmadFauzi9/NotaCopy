import { useState } from 'react'
import type { BusinessProfile } from '../../domain/models'

export function BusinessAvatar({ profile, className }: { profile: BusinessProfile; className: string }) {
  const [failedLogo, setFailedLogo] = useState<string | null>(null)
  const name = profile.name.trim() || 'NotaCopy'
  const initials = name.split(/\s+/).slice(0, 2).map(word => [...word][0]).join('').toLocaleUpperCase('id-ID')
  const logo = profile.logoDataUrl
  return <span className={`${className} business-avatar`} title={name}>
    {logo && logo !== failedLogo
      ? <img src={logo} alt={`Logo ${name}`} onError={() => setFailedLogo(logo)}/>
      : <span aria-label={`Inisial ${name}`}>{initials}</span>}
  </span>
}
