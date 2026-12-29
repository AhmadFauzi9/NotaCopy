import { BadgeCheck, Clock3, FileText, ShieldAlert, ShoppingBag } from 'lucide-react'

export function StatusBadge({ label, kind, prefix }: { label: string; kind: 'payment' | 'order'; prefix?: string }) {
  const paymentTone = label === 'Lunas' ? 'green' : label === 'Bayar sebagian' ? 'orange' : label === 'Belum bayar' ? 'red' : label === 'Draft' ? 'blue' : 'gray'
  const orderTone = label === 'Selesai' || label === 'Sudah diambil' ? 'green' : label === 'Dalam proses' ? 'blue' : label === 'Dibatalkan' ? 'red' : 'gray'
  const Icon = kind === 'payment' ? label === 'Lunas' ? BadgeCheck : label === 'Draft' ? FileText : Clock3 : label === 'Dibatalkan' ? ShieldAlert : label === 'Dalam proses' ? ShoppingBag : BadgeCheck
  return <span className={`badge ${kind === 'payment' ? paymentTone : orderTone}`}><Icon size={13}/>{prefix && <span className="mobile-status-prefix">{prefix} </span>}{label}</span>
}
