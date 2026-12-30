import type {Transaction} from '../../domain/models'
import {rupiah} from '../../lib/format'
import {Disclosure} from '../../components/ui/disclosure'
function ReceiptInternalPricingList({ transaction }: { transaction: Transaction }) {
  const items = transaction.items.filter(item => item.calculation)
  if (!items.length) return null
  return <div className="grid gap-2">{items.map(item => {
    const snapshot = item.calculation
    if (!snapshot) return null
    return <article key={item.id ?? `${item.name}-${snapshot.serviceId}`} className="grid gap-0.5 text-xs text-slate-600">
      <strong className="text-slate-800">{item.name}</strong>
      <span>Tarif otomatis satu sisi {rupiah(snapshot.automaticUnitPrice)} · tarif aktual {rupiah(snapshot.unitPrice)}{snapshot.singleSidedOverride !== undefined ? ' · override aktif' : ''}</span>
      {(snapshot.automaticDuplexUnitPrice !== undefined || snapshot.duplexUnitPrice !== undefined) && <span>Tarif otomatis dua sisi {rupiah(snapshot.automaticDuplexUnitPrice ?? 0)} · tarif aktual {rupiah(snapshot.duplexUnitPrice ?? snapshot.automaticDuplexUnitPrice ?? 0)}{snapshot.doubleSidedOverride !== undefined ? ' · override aktif' : ''}</span>}
      {snapshot.tierMinimumQuantity !== null && <span>Harga grosir mulai {snapshot.tierMinimumQuantity} {snapshot.unit}</span>}
    </article>
  })}</div>
}
export function ReceiptInternalPricing({ transaction }: { transaction: Transaction }) {
  const items = transaction.items.filter(item => item.calculation)
  if (!items.length) return null
  return <>
    <div className="md:hidden">
      <Disclosure className="receipt-internal-pricing !p-0" title="Rincian tarif internal">
        <div className="px-3 pb-3"><ReceiptInternalPricingList transaction={transaction}/></div>
      </Disclosure>
    </div>
    <section className="hidden md:grid gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
      <h3 className="text-xs font-semibold text-slate-700">Rincian tarif internal</h3>
      <ReceiptInternalPricingList transaction={transaction}/>
    </section>
  </>
}
