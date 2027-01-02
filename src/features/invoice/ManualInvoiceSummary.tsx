import type {CalculationResult} from '../../domain/calculationEngine'
import type {Service} from '../../domain/models'
import {rupiah} from '../../lib/format'

/** Ringkasan memakai tipografi item lama; tarif berasal dari hasil hitung existing. */
export function ManualInvoiceSummary({service,paper,result}:{service:Service;paper:string;result:CalculationResult|null}){
 return <div className="manual-item-summary">
  <div className="invoice-item-copy"><strong>{service.name}</strong>
   {result&&<span>{service.kind==='unit'?<>{result.quantity} {service.unit} · {rupiah(result.unitPrice)} / {service.unit}</>:<>{paper&&<>{paper} · </>}{result.singleSidedSheets>0&&<>1 sisi: {rupiah(result.unitPrice)} / lembar</>}{result.singleSidedSheets>0&&result.doubleSidedSheets>0&&' · '}{result.doubleSidedSheets>0&&<>2 sisi: {rupiah(result.duplexUnitPrice??0)} / lembar</>}</>}</span>}
  </div>
  <strong className="invoice-item-price" aria-label="Total harga item">{result?rupiah(result.total):'—'}</strong>
 </div>
}
