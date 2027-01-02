import { ServicePaperField } from '../../../components/ui/service-paper-field'
import { servicePaper } from '../../../domain/servicePaper'
import { usePaperLabel } from '../../../components/ui/use-paper-label'
import { ChoiceSelect } from '../../../components/ui/choice-select'
import { needsDuplexRate, needsFreeConfirmation, zeroPriceKey } from '../../../domain/pricingReadiness'
import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { NumberInput } from '../../../components/ui/number-input'
import { Button } from '../../../components/ui/button'
import type { ItemProposal, SmartCatalog } from '../domain/types'
import { proposalToItem, serviceNeedsPaper } from '../domain/adapter'
import { itemCalculation } from '../../../domain/invoiceCalculation'
import { rupiah } from '../../../lib/format'
import type { InvoiceDraftItem } from '../../../domain/invoiceSession'
import { itemSetupMessage } from '../domain/chatPresentation'
import { PricingSetupNotice } from './PricingSetupNotice'
import { resetInvalidNumericProposal } from '../domain/numericInput'
import { extractItemName } from '../domain/parser'

type NumericKey = 'single' | 'double' | 'pages' | 'copies' | 'quantity' | 'manualSingle' | 'manualDouble' | 'manualUnit'
const integer = (value: string, min: number) => value.trim() !== '' && Number.isSafeInteger(Number(value)) && Number(value) >= min
export function DynamicForm({ proposal, catalog, onApply, onCancel }: { proposal: ItemProposal; catalog: SmartCatalog; onApply: (item: InvoiceDraftItem, proposal: ItemProposal) => void; onCancel: () => void }) {
  const [form, setForm] = useState(()=>{const safe=resetInvalidNumericProposal(proposal,catalog,extractItemName(proposal.source).input),registered=catalog.services.find(s=>s.id===safe.serviceId);return registered&&!safe.customService&&!safe.paperSize?{...safe,paperSize:servicePaper(registered,catalog.paperSizes)}:safe})
  const paperLabel=usePaperLabel()
  const [editing, setEditing] = useState<string[]>([])
  const [visited, setVisited] = useState<string[]>([])
  const patch = (change: Partial<ItemProposal>, key: string) => { if(change.serviceId){const next=catalog.services.find(s=>s.id===change.serviceId);if(next)change={...change,customService:undefined,paperSize:servicePaper(next,catalog.paperSizes)}} setForm(current => ({ ...current, ...change, issue: undefined, ...(change.copies!==undefined||change.mode!==undefined?{unconfirmedCopies:undefined}:{}) })); setEditing(current => [...new Set([...current,key])]) }
  const service = form.customService ?? catalog.services.find(s => s.id === form.serviceId && s.active)
  const hasPaper = catalog.paperSizes.some(p => p.active && p.name === form.paperSize)
  const show = (key: string, known: boolean) => !known || editing.includes(key)
  let item: InvoiceDraftItem | undefined
  try { item = proposalToItem(form, catalog) } catch { /* Informasi yang kurang diminta melalui isian di bawah. */ }
  const result = item && itemCalculation(item, catalog.services)
  const pricingMessage = item && itemSetupMessage(item, catalog)
  const summaries: { key: string; label: string; value: string }[] = []
  const known = (key: string, label: string, value: string, valid: boolean) => {
    if (valid && !editing.includes(key)) summaries.push({ key, label, value })
    return show(key,valid)
  }
  const showService = known('service','Layanan',service?.name ?? '',!!service)
  const lockedPaper=!!service&&!form.customService
  const showPaper = !!service && serviceNeedsPaper(service) && (lockedPaper||known('paper','Ukuran kertas',form.paperSize,hasPaper))
  const showMode = !!service && service.kind !== 'unit' && known('mode','Perhitungan',form.mode === 'pages' ? 'Halaman × rangkap' : 'Jumlah lembar',true)
  const showSide = !!service && service.kind !== 'unit' && known('side','Sisi cetak',form.side === 'single' ? 'Satu sisi' : form.side === 'duplex' ? 'Dua sisi' : 'Gabungan',!!form.side && !(form.mode === 'pages' && form.side === 'mixed'))
  const fields: { key: NumericKey; label: string; min: number; optional?: boolean }[] = service?.kind === 'unit'
    ? [{ key:'quantity', label:`Jumlah (${service.unit})`, min:1 }]
    : !service || !form.side ? [] : form.mode === 'pages'
      ? [{ key:'pages', label:'Jumlah halaman', min:1 }, { key:'copies', label:'Jumlah rangkap', min:1 }]
      : [...(form.side !== 'duplex' ? [{ key:'single' as const,label:'Lembar satu sisi',min:form.side === 'mixed' ? 0 : 1 }] : []), ...(form.side !== 'single' ? [{ key:'double' as const,label:'Lembar dua sisi',min:form.side === 'mixed' ? 0 : 1 }] : [])]
  const visibleFields = fields.filter(field => known(field.key,field.label,form[field.key],integer(form[field.key],field.min) && form[field.key]!=='0'))
  const numeric = ({ key, label, min, optional = false }: { key: NumericKey; label: string; min: number; optional?: boolean }) => <label className="field" key={key}><span>{label}</span><NumberInput aria-label={label} emptyAsZero={!optional} min={min} step="1" value={form[key]} onChange={e => patch({ [key]:e.target.value },key)} onBlur={() => setVisited(current => [...new Set([...current,key])])}/>{visited.includes(key) && !(optional && form[key] === '') && !integer(form[key],min) && <small className={!optional&&Number(form[key])===0?undefined:"form-error"} role={!optional&&Number(form[key])===0?"status":"alert"}>{!optional&&Number(form[key])===0?'Isi jumlah untuk menghitung.':min === 0 ? 'Isi angka bulat, minimal 0.' : 'Isi angka bulat, minimal 1.'}</small>}</label>
  return <form className="smart-dynamic-form" aria-label="Lengkapi layanan" onSubmit={e => { e.preventDefault(); if (item && !needsDuplexRate(item,catalog.services) && !needsFreeConfirmation(item,catalog.services)) onApply(item,form) }}>
    <h3>{proposal.issue ? 'Periksa isian' : 'Lengkapi layanan'}</h3>
    <label className="field"><span>Nama item <small>(opsional)</small></span><input aria-label="Nama item" maxLength={160} value={form.itemName??''} onChange={event=>patch({itemName:event.target.value},'itemName')} placeholder="Contoh: KTP atau Surat pengantar"/></label>
    {summaries.length > 0 && <div className="smart-known-fields" aria-label="Informasi yang sudah dikenali">{summaries.map(summary => <button data-action="edit" type="button" key={summary.key} aria-label={`Ubah ${summary.label.toLowerCase()}`} onClick={() => setEditing(current => [...current,summary.key])}><span><small>{summary.label}</small>{summary.value}</span><Pencil size={13} aria-hidden="true"/></button>)}</div>}
    {showService && <label className="field"><span>Layanan</span><ChoiceSelect label="Layanan" value={form.serviceId} onValueChange={value=>patch({serviceId:value},'service')} options={[{value:'',label:'Pilih layanan'},...(form.customService?[{value:form.serviceId,label:form.customService.name+' (sekali saja)'}]:[]),...catalog.services.filter(s=>s.active).map(s=>({value:s.id,label:s.name,description:s.code}))]}/></label>}
    {showPaper && (lockedPaper?<ServicePaperField paper={form.paperSize}/>:<label className="field"><span>Ukuran kertas</span><ChoiceSelect label="Ukuran kertas" value={form.paperSize} onValueChange={value=>patch({paperSize:value},'paper')} options={[{value:'',label:'Pilih ukuran kertas'},...catalog.paperSizes.filter(p=>p.active).map(p=>({value:p.name,label:paperLabel(p.name),description:p.default?'Pilihan utama':undefined}))]}/></label>)}
    {showMode && <fieldset className="smart-radio-group"><legend>Perhitungan</legend>{[['sheets','Jumlah lembar'],['pages','Halaman × rangkap']].map(([value,label]) => <label key={value}><input type="radio" name="smart-mode" checked={form.mode === value} onChange={() => patch({ mode:value as 'sheets' | 'pages', ...(value === 'pages' && form.side === 'mixed' ? { side:'' as const } : {}) },'mode')}/>{label}</label>)}</fieldset>}
    {showSide && <fieldset className="smart-radio-group"><legend>Sisi cetak</legend>{[['single','Satu sisi'],['duplex','Dua sisi'],...(form.mode === 'sheets' ? [['mixed','Gabungan']] : [])].map(([value,label]) => <label key={value}><input type="radio" name="smart-side" checked={form.side === value} onChange={() => patch({ side:value as ItemProposal['side'], ...(value === 'single' ? { single:form.single || form.quantity,double:'0' } : value === 'duplex' ? { single:'0',double:form.double || form.quantity } : {}) },'side')}/>{label}</label>)}</fieldset>}
    {visibleFields.length > 0 && <div className="smart-fields">{visibleFields.map(numeric)}</div>}
    {service && <details className="smart-price-options" open={!!(proposal.manualSingle || proposal.manualDouble || proposal.manualUnit)}><summary>Ubah Harga</summary><div className="smart-fields">{service.kind === 'unit' ? numeric({ key:'manualUnit',label:'Tarif manual (Rp)',min:0,optional:true }) : <>{numeric({ key:'manualSingle',label:'Tarif manual satu sisi (Rp)',min:0,optional:true })}{numeric({ key:'manualDouble',label:'Tarif manual dua sisi (Rp)',min:0,optional:true })}</>}</div><p className="smart-help">Kosong mengikuti harga otomatis.{result && ` Satu sisi: ${rupiah(result.automaticUnitPrice)}${service.kind !== 'unit' ? ` · Dua sisi: ${rupiah(result.automaticDuplexUnitPrice ?? 0)}` : ''}`}</p><button data-action="neutral" type="button" className="smart-text-button" onClick={() => patch({ manualSingle:'',manualDouble:'',manualUnit:'' },'price')}>Reset ke otomatis</button></details>}
    {form.issue && <div className="smart-clarification"><p>{form.issue}</p><label className="smart-acknowledge"><input type="checkbox" onChange={() => patch({},'acknowledge')}/>Isian sudah saya periksa</label></div>}
    {item&&needsDuplexRate(item,catalog.services)&&<p className="smart-pricing-notice">Isi tarif dua sisi melalui Ubah Harga.</p>}
    {pricingMessage && <PricingSetupNotice message={pricingMessage} serviceId={item?.serviceId} paperSize={item?.paperSize}/>}
    {item&&needsFreeConfirmation(item,catalog.services)&&<label className="smart-acknowledge"><input type="checkbox" onChange={e=>patch({freePriceConfirmation:e.target.checked?zeroPriceKey(item!,catalog.services)??undefined:undefined},'free')}/>Saya mengonfirmasi layanan ini gratis (Rp0).</label>}
    {result && <span className="smart-item-result">Nilai item <strong>{rupiah(result.total)}</strong></span>}
    <div className="smart-form-actions"><Button type="button" variant="outline" onClick={onCancel}>Batalkan usulan</Button><Button type="submit" disabled={!item || needsDuplexRate(item,catalog.services) || needsFreeConfirmation(item,catalog.services)}>Gunakan item</Button></div>
  </form>
}
