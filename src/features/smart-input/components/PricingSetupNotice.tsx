import { Link } from 'react-router-dom'

export function PricingSetupNotice({ message, serviceId, paperSize }: { message: string; serviceId?: string; paperSize?: string }) {
  const params = new URLSearchParams({ bagian: 'services', ...(serviceId ? { layanan: serviceId } : {}), ...(paperSize ? { kertas: paperSize } : {}) })
  return <aside className="smart-pricing-notice" role="note"><p>{message}</p><Link to={`/pengaturan?${params}`}>Atur layanan & harga</Link></aside>
}
