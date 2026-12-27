import type { PriceTier } from '../../domain/models'

/** Informasi editor saja; tidak memblokir simpan atau mengubah perhitungan. */
export function wholesaleIncreaseMessage(tiers:PriceTier[],index:number,field:'price'|'duplexPrice',unit=false):string|null {
 const tier=tiers[index]
 if(!tier||!Number.isSafeInteger(tier.minimumQuantity)||tier.minimumQuantity<1)return null
 const previous=tiers.filter(t=>t.minimumQuantity<tier.minimumQuantity).sort((a,b)=>b.minimumQuantity-a.minimumQuantity)[0]
 const price=tier[field],before=previous?.[field]
 if(!Number.isSafeInteger(price)||price!<0||!Number.isSafeInteger(before)||before!<0||price!<=before!)return null
 return `Tarif ${unit?'layanan':field==='price'?'satu sisi':'dua sisi'} lebih tinggi dari rentang sebelumnya.`
}
