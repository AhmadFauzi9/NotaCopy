// Font Awesome Free Solid lokal: tidak memerlukan CDN/koneksi internet.
const glyphs = {
  chevron: '\uf078', filter: '\uf0b0', receipt: '\uf543', wallet: '\uf555',
  payment: '\uf51e', debt: '\uf4c0', check: '\uf00c', key: '\uf084',
} as const

export function AppIcon({ name }: { name: keyof typeof glyphs }) {
  return <span className="app-icon" aria-hidden="true">{glyphs[name]}</span>
}
