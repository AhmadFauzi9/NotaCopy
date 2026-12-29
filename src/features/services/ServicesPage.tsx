import { serviceDeletionBlock } from '../../domain/serviceDeletion'
import {feedback} from '../../platform/feedback'
import { invoiceSessionStore } from '../../repositories/InvoiceSessionRepository'
import { usePaperLabel } from '../../components/ui/use-paper-label'
import { paperDimensionsLabel } from '../../domain/paperSizes'
import { confirmDialog, inputDialog, notifyDialog } from '../../platform/appDialog'
import { ChoiceSelect } from '../../components/ui/choice-select'
import { FieldFeedback } from '../../components/ui/field-feedback'
import { NumberInput } from '../../components/ui/number-input'
import { Fragment, useEffect, useRef, useState } from 'react'
import { ServiceIcon } from '../../components/ui/service-icon'
import { ChevronLeft, ChevronRight, FilePlus2, Plus, Search, Star, Trash2 } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { validateTiers } from '../../domain/calculationEngine'
import { itemCalculation, fresh, serviceForPaper } from '../../domain/invoiceCalculation'
import type { PaperSize, Service } from '../../domain/models'
import { favoriteServiceIds } from '../../repositories/mock/data'
import { useDemo } from '../../state/demo-context'
import { baseRateFromFirstTier, syncFirstTierRate, changeWholesaleRange, initialWholesaleRanges, newEditorService, serviceEditorPaper } from './serviceEditor'
import { WholesaleRangeControl } from './WholesaleRangeControl'
import { wholesaleIncreaseMessage } from './wholesaleWarnings'
import {defaultServiceCode,uniqueServiceCode} from '../../domain/serviceCode'

type ServiceFilter = 'Semua' | 'Aktif' | 'Nonaktif'
type Focus = 'all' | 'services' | 'papers'
const priceOf = (value: string) => value.trim() === '' ? Number.NaN : Number(value)

export function ServicesPage({ focus = 'all', initialServiceId, initialPaper, focusWholesale = false, onDirtyChange }: { onDirtyChange?:(dirty:boolean)=>void; focus?: Focus; initialServiceId?: string; initialPaper?: string; focusWholesale?: boolean }) {
  const { native, services, transactions, paperSizes, updateCatalog,settings,updateSettings } = useDemo()
  const paperLabel=usePaperLabel()
  const [selectedId, setSelectedId] = useState(services.find(service => service.id === initialServiceId)?.id ?? services[0]?.id ?? '')
  const [paperSelections, setPaperSelections] = useState<Record<string,string>>(() => initialPaper ? {[selectedId]:initialPaper} : {})
  const [creating, setCreating] = useState(false)
  const creatingRef = useRef(false)
  const automaticCodeIds=useRef(new Set<string>())
  const [deleting,setDeleting]=useState(false)
  const deletingRef=useRef(false)
  const wholesaleRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!focusWholesale) return
    wholesaleRef.current?.scrollIntoView({ block:'center' })
    wholesaleRef.current?.focus({ preventScroll:true })
  },[focusWholesale])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<ServiceFilter>('Semua')
  const [error, setError] = useState('')
  const [rateErrors,setRateErrors]=useState<Record<string,string>>({})
  const [rateDrafts,setRateDrafts]=useState<Record<string,string>>({})
  const [tierTouched,setTierTouched]=useState<Set<string>>(new Set())
  const selectedService = services.find(service => service.id === selectedId)
  const paper = serviceEditorPaper(selectedService,paperSizes,paperSelections[selectedId])
  const setPaper = (value:string) => setPaperSelections(current=>({...current,[selectedId]:value}))
  const resolvedRate=selectedService?serviceForPaper(selectedService,paper):undefined
  const rate=resolvedRate?{price:resolvedRate.price,duplexPrice:resolvedRate.duplexPrice,tiers:resolvedRate.tiers}:{price:0,duplexPrice:undefined,tiers:[] as Service['tiers']}
  const activeServices = services.filter(service => filter === 'Semua' || (filter === 'Aktif' ? service.active : !service.active)).filter(service => `${service.name} ${service.code}`.toLocaleLowerCase('id-ID').includes(query.toLocaleLowerCase('id-ID')))
  const [tierDraft,setTierDraft]=useState<{key:string;tiers:Service['tiers']}|null>(null)
  useEffect(()=>{onDirtyChange?.(tierDraft!==null);return()=>onDirtyChange?.(false)},[tierDraft,onDirtyChange])
  const discardRangeDraft=async()=>{if(tierDraft&&!await confirmDialog('Buang perubahan harga?', 'Rentang harga belum disimpan.', 'Buang perubahan'))return false;setTierDraft(null);return true}
  const [tierMessage,setTierMessage]=useState('')
  const [previewQuantity,setPreviewQuantity]=useState('100')
  const [previewSide,setPreviewSide]=useState<'single'|'duplex'>('single')
  const tierKey=(selectedService?.id??'')+'|'+paper
  const storedTiers=rate.tiers.map((tier,index)=>({...tier,maximumQuantity:tier.maximumQuantity===undefined?(rate.tiers[index+1]?.minimumQuantity?rate.tiers[index+1]!.minimumQuantity-1:null):tier.maximumQuantity}))
  const tiers=tierDraft?.key===tierKey?tierDraft.tiers:storedTiers.length?storedTiers:initialWholesaleRanges(selectedService?.kind!=='unit',rate.price,rate.duplexPrice)
  const previewService=selectedService?{...selectedService,paperPricing:{...selectedService.paperPricing,[paper]:{...rate,tiers}}}:undefined
  const preview=previewService&&tiers.every(t=>Number.isFinite(t.price)&&(selectedService?.kind==='unit'||Number.isFinite(t.duplexPrice)))?itemCalculation({...fresh(previewService.id,paper),mode:'sheets',quantity:selectedService?.kind==='unit'||previewSide==='single'?previewQuantity:'0',doubleQuantity:previewSide==='duplex'?previewQuantity:'0'},[previewService]):null
  const tierIssues=selectedService?validateTiers(tiers,selectedService.kind!=='unit'):[]
  const saveTierRanges=async()=>{
    if(!selectedService||tierIssues.length){setError(tierIssues[0]?.message??'Pilih layanan.');return}
    const ok=await updateCatalog(services.map(service=>service.id===selectedService.id?{...service,volumePricingEnabled:true,paperPricing:{...service.paperPricing,[paper]:baseRateFromFirstTier(rate,tiers,service.kind!=='unit')}}:service),paperSizes)
    if(ok){setTierDraft(null);setRateDrafts(current=>Object.fromEntries(Object.entries(current).filter(([key])=>!key.startsWith(tierKey+'|'))));setRateErrors(current=>Object.fromEntries(Object.entries(current).filter(([key])=>!key.startsWith(tierKey+'|'))));setTierMessage('Rentang harga dan tarif layanan tersimpan.');feedback.success('Rentang harga dan tarif layanan berhasil disimpan.','catalog-save');setError('')}
  }

  const updateService = (patch: Partial<Service>) => {
    if (!selectedService) return
    if('code' in patch)automaticCodeIds.current.delete(selectedService.id)
    else if(automaticCodeIds.current.has(selectedService.id)&&('name' in patch||'kind' in patch)){
      const next={...selectedService,...patch}
      patch={...patch,code:uniqueServiceCode(defaultServiceCode(next,paperSizes.map(p=>p.name)),services.filter(s=>s.id!==selectedService.id))}
    }
    void updateCatalog(services.map(service => service.id === selectedService.id ? { ...service, ...patch } : service), paperSizes)
  }
  const updateRate = (field: 'price' | 'duplexPrice', value: string) => {
    if (!selectedService) return
    const key=tierKey+'|'+field
    setRateDrafts(current=>({...current,[key]:value}))
    const next = priceOf(value)
    const message=!value.trim()?'Isi tarif terlebih dahulu.':!Number.isSafeInteger(next)||next<0?'Gunakan angka bulat, minimal Rp0.':''
    setRateErrors(current=>({...current,[key]:message}))
    if(message)return
    if(tierDraft?.key===tierKey){setTierDraft(current=>current?{...current,tiers:syncFirstTierRate(current.tiers,field,next)}:current)}
    setError('')
    updateService({ paperPricing: { ...selectedService.paperPricing, [paper]: { ...rate, [field]: next, tiers: syncFirstTierRate(rate.tiers,field,next) } } })
  }
  const updateTiers = (tiers: Service['tiers']) => {
    setRateDrafts(current=>Object.fromEntries(Object.entries(current).filter(([key])=>!key.startsWith(tierKey+'|'))))
    setRateErrors(current=>Object.fromEntries(Object.entries(current).filter(([key])=>!key.startsWith(tierKey+'|'))))
    setTierDraft({key:tierKey,tiers});setTierMessage('');setError('')
  }
  const markTier=(index:number,field:string)=>setTierTouched(current=>new Set(current).add(tierKey+'|'+index+'|'+field))
  const updateRange=(index:number,patch:Partial<Service['tiers'][number]>)=>updateTiers(changeWholesaleRange(tiers,index,patch))
  const updatePaperSizes = (next: PaperSize[]) => { void updateCatalog(services, next) }
  const addService = async () => {
    if(creatingRef.current)return
    creatingRef.current=true
    try {
      if(!await discardRangeDraft())return
      setCreating(true)
      const next=newEditorService(services)
      if(!await updateCatalog([...services,next],paperSizes))return
      automaticCodeIds.current.add(next.id)
      setPaperSelections(current=>({...current,[next.id]:serviceEditorPaper(next,paperSizes)}))
      setSelectedId(next.id);setFilter('Semua');setQuery('');setTierMessage('');setError('')
      requestAnimationFrame(() => {
        document.querySelector('.service-list-row.selected')?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
      })
    } finally {creatingRef.current=false;setCreating(false)}
  }
  const deleteService = async (target: Service) => {
    if(creatingRef.current||deletingRef.current)return
    deletingRef.current=true
    try {
      const blocked=serviceDeletionBlock(target,transactions,invoiceSessionStore.current)
      if(blocked){await notifyDialog('Layanan belum bisa dihapus',blocked);return}
      if(!await confirmDialog('Hapus layanan?', 'Hapus layanan "'+target.name+'" ('+target.code+') beserta tarif dan harga grosirnya dari daftar?'+(tierDraft?' Perubahan rentang yang belum disimpan juga akan dibuang.':''), 'Hapus layanan'))return
      setDeleting(true)
      if(!await updateCatalog(services.filter(service=>service.id!==target.id),paperSizes))return
      setSelectedId(activeServices.find(service=>service.id!==target.id)?.id??'')
      setTierDraft(null);setTierMessage('');setError('')
      setRateDrafts(current=>Object.fromEntries(Object.entries(current).filter(([key])=>!key.startsWith(target.id+'|'))))
      setRateErrors(current=>Object.fromEntries(Object.entries(current).filter(([key])=>!key.startsWith(target.id+'|'))))
    } finally {setDeleting(false);deletingRef.current=false}
  }
  const addPaper = async () => {
    const name = await inputDialog('Tambah ukuran kertas', 'Nama ukuran kertas baru')
    if (!name?.trim()) return
    if (paperSizes.some(item => item.name.toLowerCase() === name.trim().toLowerCase())) { void notifyDialog('Ukuran sudah ada', 'Gunakan nama ukuran kertas yang berbeda.'); return }
    updatePaperSizes([...paperSizes, { id: `custom-${Date.now()}`, name: name.trim(), active: true, favorite: false, default: false }])
    setPaper(name.trim())
  }

  const servicesPanel = <div className="service-management-workspace">
    <aside className="service-list-panel">
      <div className="service-list-heading"><div><h3>Daftar layanan</h3><p>{services.length} layanan</p></div><Button variant="outline" disabled={creating||deleting} onClick={()=>void addService()}><FilePlus2 size={15}/>{creating?'Menambah...':'Tambah'}</Button></div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 my-2.5">
        <label className="service-search w-full sm:w-[300px] shrink-0 !mt-0"><Search size={16}/><input aria-label="Cari layanan" placeholder="Cari nama atau kode" value={query} onChange={event => setQuery(event.target.value)}/></label>
        <div className="service-filter-tabs !my-0 flex-1" role="group" aria-label="Filter status layanan">{(['Semua', 'Aktif', 'Nonaktif'] as const).map(item => <button type="button" key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div>
      </div>
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          aria-label="Geser daftar layanan ke kiri"
          onClick={() => {
            const el = document.querySelector('.service-list')
            if (el) el.scrollBy({ left: -(window.innerWidth <= 640 ? el.clientWidth + 10 : 200), behavior: 'smooth' })
          }}
          className="flex-none grid place-items-center w-9 h-9 rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50"
        >
          <ChevronLeft size={16} />
        </button>
        <div className="service-list flex-1 min-w-0" role="list">{activeServices.map(service => <div role="listitem" tabIndex={0} className={`service-list-row cursor-pointer ${selectedService?.id === service.id ? 'selected' : ''}`} key={service.id} onClick={async () => { if(creating||deleting)return;if(service.id!==selectedId&&!await discardRangeDraft())return;setSelectedId(service.id);setError('');setTierMessage('') }} onKeyDown={async event => { if(event.key==='Enter'||event.key===' '){event.preventDefault();if(creating||deleting)return;if(service.id!==selectedId&&!await discardRangeDraft())return;setSelectedId(service.id);setError('');setTierMessage('')} }}><span className="service-list-mark"><ServiceIcon service={service}/></span><span className="service-list-copy pr-7"><strong>{service.name}</strong><small>{service.code} · {service.unit}</small></span><span className={`badge ${service.active ? 'green' : 'gray'}`}>{service.active ? 'Aktif' : 'Nonaktif'}</span><button type="button" aria-label={`Hapus ${service.name}`} title="Hapus layanan" disabled={creating||deleting} onClick={event => { event.stopPropagation(); void deleteService(service) }} className="absolute bottom-2 right-2 grid place-items-center w-7 h-7 rounded-md text-red-500 hover:bg-red-50 cursor-pointer"><Trash2 size={14}/></button></div>)}</div>
        <button
          type="button"
          aria-label="Geser daftar layanan ke kanan"
          onClick={() => {
            const el = document.querySelector('.service-list')
            if (el) el.scrollBy({ left: window.innerWidth <= 640 ? el.clientWidth + 10 : 200, behavior: 'smooth' })
          }}
          className="flex-none grid place-items-center w-9 h-9 rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50"
        >
          <ChevronRight size={16} />
        </button>
      </div>
      {!activeServices.length && <div className="service-list-empty">Tidak ada layanan yang cocok.</div>}
    </aside>
    {selectedService ? <section className="service-editor-panel">
      <header className="service-editor-heading"><div><p className="eyebrow">PENGATURAN LAYANAN</p><h3>{selectedService.name}</h3><p>{selectedService.code} · tarif tersimpan per ukuran kertas</p></div><div className="service-editor-actions"><label className="service-active-control"><span>{selectedService.active ? 'Aktif' : 'Nonaktif'}</span><button type="button" role="switch" aria-label="Layanan aktif" disabled={creating||deleting} aria-checked={selectedService.active} className={`switch ${selectedService.active ? 'on' : ''}`} onClick={() => updateService({ active: !selectedService.active })}><span/></button></label></div></header>
      <fieldset disabled={creating||deleting} className="service-editor-form">
        <section className="service-form-section"><h4>Informasi layanan</h4><div className="service-form-grid"><label className="field"><span>Nama layanan</span><input value={selectedService.name} onChange={event => updateService({ name: event.target.value })}/></label><label className="field"><span>Kode layanan</span><input value={selectedService.code} onChange={event => updateService({ code: event.target.value })}/></label><label className="field"><span>Jenis perhitungan</span><ChoiceSelect label="Jenis layanan" value={selectedService.kind} onValueChange={value=>{const kind=value as Service['kind'];updateService({kind,unit:kind==='unit'?'layanan':'lembar'})}} options={[{value:'copy',label:'Fotokopi',description:'Tarif satu sisi dan dua sisi'},{value:'print',label:'Print',description:'Tarif satu sisi dan dua sisi'},{value:'unit',label:'Satuan',description:'Jilid, laminasi, scan, dan lainnya'}]}/><small>{selectedService.kind==='unit'?'Harga satuan memakai satu tarif. Pilih Fotokopi atau Print untuk mengatur tarif satu sisi dan dua sisi.':'Tarif satu sisi dan dua sisi dapat diatur terpisah.'}</small></label><label className="field"><span>Satuan</span><input value={selectedService.unit} onChange={event => updateService({ unit: event.target.value })}/></label></div><label className="service-favorite-control"><span><Star size={16}/>Tampilkan sebagai layanan favorit</span><input type="checkbox" checked={selectedService.favorite ?? favoriteServiceIds.includes(selectedService.id)} onChange={event => updateService({ favorite: event.target.checked })}/></label></section>
        <section className="service-form-section"><div className="service-rate-heading"><div><h4>Tarif layanan</h4><p>Tarif {paper} khusus untuk layanan ini. Ukuran lain diatur terpisah.</p></div></div><div className={`service-rate-fields ${selectedService.kind==='unit'?'service-rate-fields-unit':''}`}><label className="field service-rate-paper"><span>Ukuran kertas</span><ChoiceSelect label="Ukuran kertas" value={paper} onValueChange={async value=>{if(!await discardRangeDraft())return;setPaper(value);setError('');setTierMessage('')}} options={paperSizes.map(item=>({value:item.name,label:paperLabel(item.name)}))}/></label><label className="field"><span>Tarif satu sisi / dasar (Rp)</span><NumberInput aria-label="Tarif satu sisi atau dasar" aria-invalid={!!rateErrors[tierKey+'|price']} min="0" step="1" value={rateDrafts[tierKey+'|price']??(tierDraft?.key===tierKey&&tiers[0]?Number.isFinite(tiers[0].price)?String(tiers[0].price):'':String(rate.price))} onChange={event => updateRate('price', event.target.value)}/>{rateErrors[tierKey+'|price']&&<FieldFeedback>{rateErrors[tierKey+'|price']}</FieldFeedback>}</label>{selectedService.kind !== 'unit' && <label className="field"><span>Tarif dua sisi (Rp)</span><NumberInput aria-label="Tarif dua sisi dasar" aria-invalid={!!rateErrors[tierKey+'|duplexPrice']} min="0" step="1" value={rateDrafts[tierKey+'|duplexPrice']??(tierDraft?.key===tierKey&&tiers[0]?Number.isFinite(tiers[0].duplexPrice)?String(tiers[0].duplexPrice):'':String(rate.duplexPrice??0))} onChange={event => updateRate('duplexPrice', event.target.value)}/>{rateErrors[tierKey+'|duplexPrice']&&<FieldFeedback>{rateErrors[tierKey+'|duplexPrice']}</FieldFeedback>}</label>}</div>
        </section>
        <section className="service-form-section service-wholesale-section">
          <div ref={wholesaleRef} tabIndex={-1} className="service-volume-heading" aria-label="Pengaturan harga grosir"><div><h4>Harga grosir berdasarkan jumlah</h4><p>Tarif yang berlaku mengikuti banyaknya pesanan pada satu item.</p></div><button type="button" role="switch" aria-label="Aktifkan harga grosir" aria-checked={selectedService.volumePricingEnabled} className={`switch ${selectedService.volumePricingEnabled ? 'on' : ''}`} onClick={() => updateService({ volumePricingEnabled: !selectedService.volumePricingEnabled })}><span/></button></div>
          {selectedService.volumePricingEnabled && <>
            {!storedTiers.length && !tierDraft && <p className="settings-help pricing-template-help">Isi tarif pada rentang awal di bawah, lalu simpan. Tarif belum diterapkan sebelum disimpan.</p>}
            <div className="pricing-table-scroll" role="region" aria-label="Tabel harga grosir" tabIndex={0}><table className={`pricing-table ${selectedService.kind==='unit'?'pricing-table-unit':''}`}><thead><tr><th className="pricing-mobile-range">Rentang</th><th className="pricing-min-cell">Mulai kuantitas</th><th className="pricing-upper-bound-cell">Sampai kuantitas</th><th><span className="pricing-desktop-label">Tarif satu sisi / dasar</span><span className="pricing-mobile-label">{selectedService.kind==='unit'?'Tarif (Rp)':'Satu sisi (Rp)'}</span></th>{selectedService.kind !== 'unit' && <th><span className="pricing-desktop-label">Tarif dua sisi / lembar</span><span className="pricing-mobile-label">Dua sisi (Rp)</span></th>}<th><span className="pricing-desktop-label">Aksi</span><span className="sr-only pricing-mobile-label">Hapus</span></th></tr></thead>
              <tbody>{tiers.map((tier, index) => {
                const rowMessages=([['price','satu sisi'],['duplexPrice','dua sisi']] as const).flatMap(([field,label])=>{
                  if(field==='duplexPrice'&&selectedService.kind==='unit')return []
                  if(!tierTouched.has(tierKey+'|'+index+'|'+field))return []
                  const issue=tierIssues.find(issue=>issue.field===`tiers.${index}.${field}`)
                  if(!issue)return []
                  const name=selectedService.kind==='unit'?'layanan':label
                  return [Number.isNaN(tier[field])?`Isi tarif ${name}.`:`Tarif ${name}: ${issue.message}`]
                })
                const rowWarnings=(selectedService.kind==='unit'?['price'] as const:['price','duplexPrice'] as const).flatMap(field=>{
                  const message=wholesaleIncreaseMessage(tiers,index,field,selectedService.kind==='unit')
                  return message?[message]:[]
                })
                return <Fragment key={`${selectedService.id}-${paper}-${index}`}><tr>
                  <td className="pricing-mobile-range"><WholesaleRangeControl minimum={tier.minimumQuantity} maximum={tier.maximumQuantity} last={index===tiers.length-1} index={index} onChange={(minimumQuantity,maximumQuantity)=>updateRange(index,{minimumQuantity,maximumQuantity})}/></td>
                  <td data-label="Mulai kuantitas" className="pricing-min-cell"><label className="sr-only" htmlFor={`min-quantity-${index}`}>Mulai kuantitas tingkat {index + 1}</label><NumberInput id={`min-quantity-${index}`} aria-label={`Mulai kuantitas tingkat ${index + 1}`} min="1" step="1" value={tier.minimumQuantity} onChange={event => updateTiers(tiers.map((current, currentIndex) => currentIndex === index ? { ...current, minimumQuantity: priceOf(event.target.value) } : current))}/></td>
                  <td data-label="Sampai kuantitas" className="pricing-upper-bound-cell"><div className="pricing-upper-bound"><NumberInput aria-label={`Sampai kuantitas tingkat ${index+1}`} min={tier.minimumQuantity} step="1" disabled={tier.maximumQuantity===null && index===tiers.length-1} value={tier.maximumQuantity??''} onChange={event=>updateRange(index,{maximumQuantity:priceOf(event.target.value)})}/>{index===tiers.length-1 && <label className="pricing-unlimited"><input type="checkbox" aria-label={`Tanpa batas tingkat ${index + 1}`} checked={tier.maximumQuantity===null} onChange={event=>updateTiers(tiers.map((current,currentIndex)=>currentIndex===index?{...current,maximumQuantity:event.target.checked?null:current.minimumQuantity}:current))}/><span>Tanpa batas</span></label>}</div></td>
                  <td data-label="Tarif satu sisi / dasar"><NumberInput aria-label={`Tarif satu sisi tingkat ${index + 1}`} onBlur={()=>markTier(index,'price')} min="0" step="1" value={Number.isFinite(tier.price)?String(tier.price):''} placeholder="Isi tarif" onChange={event => updateTiers(tiers.map((current, currentIndex) => currentIndex === index ? { ...current, price: priceOf(event.target.value) } : current))}/></td>
                  {selectedService.kind !== 'unit' && <td data-label="Tarif dua sisi / lembar"><NumberInput aria-label={`Tarif dua sisi tingkat ${index + 1}`} onBlur={()=>markTier(index,'duplexPrice')} min="0" step="1" value={Number.isFinite(tier.duplexPrice)?String(tier.duplexPrice):''} placeholder="Isi tarif" onChange={event => updateTiers(tiers.map((current, currentIndex) => currentIndex === index ? { ...current, duplexPrice: priceOf(event.target.value) } : current))}/></td>}
                  <td data-label="Aksi"><button type="button" className="pricing-delete" title={`Hapus rentang ${index + 1}`} aria-label={`Hapus tingkat harga ${index + 1}`} onClick={() => updateTiers(tiers.filter((_, currentIndex) => currentIndex !== index))}><Trash2 size={16} aria-hidden="true"/></button></td>
                </tr>{(rowMessages.length>0||rowWarnings.length>0)&&<tr className="pricing-mobile-feedback-row"><td className="pricing-feedback-desktop-cell" colSpan={selectedService.kind==='unit'?4:5}>{rowMessages.length>0&&<FieldFeedback>{rowMessages.map(message=><span className="pricing-row-message" key={message}>{message}</span>)}</FieldFeedback>}{rowWarnings.length>0&&<FieldFeedback tone="warning">{rowWarnings.map(message=><span className="pricing-row-message" key={message}>{message}</span>)}</FieldFeedback>}</td><td className="pricing-feedback-mobile-cell" colSpan={selectedService.kind==='unit'?3:4}>{rowMessages.length>0&&<FieldFeedback>{rowMessages.map(message=><span className="pricing-row-message" key={message}>{message}</span>)}</FieldFeedback>}{rowWarnings.length>0&&<FieldFeedback tone="warning">{rowWarnings.map(message=><span className="pricing-row-message" key={message}>{message}</span>)}</FieldFeedback>}</td></tr>}</Fragment>
              })}</tbody>
            </table></div>
            {!tiers.length && <p className="pricing-empty">Belum ada tingkat harga. Tambahkan tingkat pertama mulai dari kuantitas 1.</p>}
            <div className="service-tier-actions"><Button variant="outline" onClick={()=>updateTiers([...tiers,{minimumQuantity:(tiers.at(-1)?.maximumQuantity??tiers.at(-1)?.minimumQuantity??0)+1,maximumQuantity:null,price:Number.NaN,...(selectedService.kind!=='unit'?{duplexPrice:Number.NaN}:{})}])}><Plus size={15} className="pricing-add-icon" aria-hidden="true"/>Tambah rentang</Button><Button disabled={!tierDraft||tierDraft.key!==tierKey||tierIssues.length>0} onClick={()=>void saveTierRanges()}>Simpan rentang harga</Button></div>
            {tierDraft?.key===tierKey&&tierIssues.some(issue=>!issue.field.endsWith('.price')&&!issue.field.endsWith('.duplexPrice'))&&<FieldFeedback>{tierIssues.find(issue=>!issue.field.endsWith('.price')&&!issue.field.endsWith('.duplexPrice'))!.message}</FieldFeedback>}
            {tierMessage&&<FieldFeedback tone="success">{tierMessage}</FieldFeedback>}


          </>}
          {!selectedService.volumePricingEnabled && <p className="settings-help">Aktifkan harga grosir untuk mengatur tarif berdasarkan jumlah pesanan.</p>}
        </section>
        {selectedService.volumePricingEnabled && <section className="service-form-section service-preview-section">            <div className="pricing-preview"><h4>Simulasi tarif grosir</h4><label className="field"><span>Jumlah uji (lembar / satuan)</span><NumberInput aria-label="Jumlah uji harga" min="1" step="1" value={previewQuantity} onChange={e=>setPreviewQuantity(e.target.value)}/></label>{selectedService.kind!=='unit'&&<label className="field"><span>Sisi uji</span><ChoiceSelect label="Sisi uji" value={previewSide} onValueChange={value=>setPreviewSide(value as typeof previewSide)} options={[{value:'single',label:'Satu sisi'},{value:'duplex',label:'Dua sisi'}]}/></label>}<div role="status">{preview?<>Tarif {preview.tierMinimumQuantity===null?'dasar':'grosir'}: Rp{(previewSide==='duplex'&&selectedService.kind!=='unit'?preview.duplexUnitPrice??0:preview.unitPrice).toLocaleString('id-ID')} / satuan. <strong>Total Rp{preview.total.toLocaleString('id-ID')}</strong></>:tiers.some(t=>!Number.isFinite(t.price)||(selectedService.kind!=='unit'&&!Number.isFinite(t.duplexPrice)))?'Isi tarif untuk mencoba perhitungan.':'Periksa jumlah dan rentang harga.'}</div></div></section>}
      </fieldset>
      {error && <FieldFeedback>{error}</FieldFeedback>}
    </section> : <div className="service-editor-empty">Pilih layanan untuk mengatur tarif.</div>}
  </div>

  const paperPanel = <section className="paper-settings-panel"><div className="paper-settings-heading"><div><h3>Ukuran kertas</h3><p>Atur ukuran yang tersedia dan pilihan utama untuk transaksi.</p></div><Button variant="outline" onClick={addPaper}>Tambah ukuran</Button></div><div className="paper-format-preference"><label className="field"><span>Format ukuran kertas</span><ChoiceSelect label="Format ukuran kertas" value={settings.preferences.paperDimensionUnit??'mm'} onValueChange={value=>{void updateSettings({...settings,preferences:{...settings.preferences,paperDimensionUnit:value as 'mm'|'cm'}})}} options={[{value:'mm',label:'Milimeter (mm)',description:'Contoh: '+paperDimensionsLabel('A4','mm')},{value:'cm',label:'Sentimeter (cm)',description:'Contoh: '+paperDimensionsLabel('A4','cm')}]}/></label><p className="settings-help">Berlaku untuk tampilan pilihan ukuran di seluruh aplikasi. Ukuran kertas dan tarif tetap sama.</p></div><div className="paper-settings-list">{paperSizes.map(item => <article className="paper-settings-row" key={item.id}><span className="paper-size-icon"><FilePlus2 size={17}/></span><strong>{item.name}{paperDimensionsLabel(item.name,settings.preferences.paperDimensionUnit??'mm')&&<small className="paper-size-dimensions">{paperDimensionsLabel(item.name,settings.preferences.paperDimensionUnit??'mm')}</small>}</strong><label><input type="checkbox" checked={item.active} onChange={event => updatePaperSizes(paperSizes.map(paperItem => paperItem.id === item.id ? { ...paperItem, active: event.target.checked } : paperItem))}/> Aktif</label><button type="button" className="icon-button" aria-label={`Favorit ${item.name}`} aria-pressed={item.favorite} title="Favorit" onClick={() => updatePaperSizes(paperSizes.map(paperItem => paperItem.id === item.id ? { ...paperItem, favorite: !paperItem.favorite } : paperItem))}><Star size={17} fill={item.favorite ? '#f59e0b' : 'none'} color={item.favorite ? '#f59e0b' : '#94a3b8'} /></button><label><input type="radio" name="default-paper" checked={item.default} onChange={() => updatePaperSizes(paperSizes.map(paperItem => ({ ...paperItem, default: paperItem.id === item.id })))}/> Utama</label></article>)}</div></section>

  return <div data-unsaved={tierDraft!==null} className={`settings-service-page ${focus === 'all' ? 'page-content standalone-services-page' : ''}`}>
    {focus === 'all' && <div className="page-heading"><div><div className="eyebrow">{native ? 'LAYANAN & HARGA' : 'MODE DEMO'}</div><h1>Daftar layanan</h1><p>Atur layanan, ukuran kertas, dan tarif. Nota lama tetap memakai harga saat dibuat.</p></div></div>}
    {focus !== 'papers' && servicesPanel}
    {focus !== 'services' && paperPanel}
  </div>
}
