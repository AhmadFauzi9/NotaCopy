import {PageBackButton} from '../../components/ui/page-back-button'
import {createPortal} from 'react-dom'
import {ModalBackdrop} from '../../components/ui/modal-backdrop'
import {useBackLayer} from '../../components/ui/useBackLayer'
import {Disclosure} from '../../components/ui/disclosure'
import './service-catalog-lists.css'
import {initialPriceMissing,completeInitialPrice,completeInitialTierPrices} from '../../domain/initialCatalog'
import {catalogGroupOf,catalogGroups,type CatalogGroup} from '../../domain/catalogGroups'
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
import { rupiah } from '../../lib/format'
import { FilePlus2, Pencil, Plus, Search, Star, Trash2, X } from 'lucide-react'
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
import {sameServices,serviceDraftIssue,unitServiceDraft,discardIncompleteWholesaleDraft} from './serviceDraft'
import {useServiceDraftNavigation} from './useServiceDraftNavigation'

type Focus = 'all' | 'services' | 'papers'
const priceOf = (value: string) => value.trim() === '' ? Number.NaN : Number(value)

export function ServicesPage({ focus = 'all', initialServiceId, initialPaper, focusWholesale = false, onDirtyChange }: { onDirtyChange?:(dirty:boolean)=>void; focus?: Focus; initialServiceId?: string; initialPaper?: string; focusWholesale?: boolean }) {
  const { native, services:storedServices, transactions, paperSizes, updateCatalog,settings,updateSettings } = useDemo()
  const [serviceDraft,setServiceDraft]=useState<Service[]|null>(null)
  const services=serviceDraft??storedServices
  const baseServices=useRef<Service[]|null>(null)
  const [saving,setSaving]=useState(false)
  const savingRef=useRef(false)
  const [touchedTierKeys,setTouchedTierKeys]=useState(new Set<string>())
  const paperLabel=usePaperLabel()
  const [selectedId, setSelectedId] = useState(services.find(service => service.id === initialServiceId)?.id ?? services[0]?.id ?? '')
  const [editorOpen,setEditorOpen]=useState(!!initialServiceId||focusWholesale)
  const [detailServiceId, setDetailServiceId] = useState<string | null>(null)
  const [catalogGroup,setCatalogGroup]=useState<CatalogGroup>(()=>catalogGroupOf(services.find(s=>s.id===initialServiceId)??services[0]!))
  const [paperSelections, setPaperSelections] = useState<Record<string,string>>(() => initialPaper ? {[selectedId]:initialPaper} : {})
  const [creating, setCreating] = useState(false)
  const creatingRef = useRef(false)
  const serviceNameRef = useRef<HTMLInputElement>(null)
  const pendingNameFocus = useRef<string | null>(null)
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
  const [error, setError] = useState('')
  const [rateErrors,setRateErrors]=useState<Record<string,string>>({})
  const [rateDrafts,setRateDrafts]=useState<Record<string,string>>({})
  const [tierTouched,setTierTouched]=useState<Set<string>>(new Set())
  const selectedService = services.find(service => service.id === selectedId)
  const resolvedSelectedId = selectedService?.id
  useEffect(() => {
    if (creating || !resolvedSelectedId || !pendingNameFocus.current) return
    if (pendingNameFocus.current !== resolvedSelectedId) { pendingNameFocus.current = null; return }
    const frame = requestAnimationFrame(() => {
      const input = serviceNameRef.current
      if (!input || input.matches(':disabled')) return
      pendingNameFocus.current = null
      document.querySelector('.service-list-row.selected')?.scrollIntoView({ behavior:'auto', inline:'center', block:'nearest' })
      input.focus({ preventScroll:true })
      input.select()
      input.scrollIntoView({ block:'center', inline:'nearest' })
    })
    return () => cancelAnimationFrame(frame)
  }, [creating, resolvedSelectedId])
  const paper = serviceEditorPaper(selectedService,paperSizes,paperSelections[selectedId])
  const setPaper = (value:string) => setPaperSelections(current=>({...current,[selectedId]:value}))
  const resolvedRate=selectedService?serviceForPaper(selectedService,paper):undefined
  const rate=resolvedRate?{price:resolvedRate.price,duplexPrice:resolvedRate.duplexPrice,tiers:resolvedRate.tiers}:{price:0,duplexPrice:undefined,tiers:[] as Service['tiers']}
  const activeServices = services.filter(service=>catalogGroupOf(service)===catalogGroup).filter(service => `${service.name} ${service.code}`.toLocaleLowerCase('id-ID').includes(query.toLocaleLowerCase('id-ID')))
  const [tierDraft,setTierDraft]=useState<{key:string;tiers:Service['tiers']}|null>(null)
  const [tierMessage,setTierMessage]=useState('')
  const dirty=serviceDraft!==null||Object.values(rateErrors).some(Boolean)
  useEffect(()=>{onDirtyChange?.(dirty||saving);return()=>onDirtyChange?.(false)},[dirty,saving,onDirtyChange])
  const leaveRangeEditor=async()=>{setTierDraft(null);return true}
  const stageServices=(next:Service[])=>{
    if(savingRef.current)return
    const unchanged=sameServices(next,storedServices)
    if(unchanged)baseServices.current=null
    else if(!baseServices.current)baseServices.current=structuredClone(storedServices)
    setServiceDraft(unchanged?null:next)
    setError('');setTierMessage('')
  }
  const clearDraft=()=>{
    setServiceDraft(null);baseServices.current=null;setTierDraft(null);setRateDrafts({});setRateErrors({});setTierTouched(new Set());setTouchedTierKeys(new Set());pendingNameFocus.current=null;automaticCodeIds.current.clear();setError('');setTierMessage('')
    if(!storedServices.some(s=>s.id===selectedId))setSelectedId(storedServices.find(s=>catalogGroupOf(s)===catalogGroup)?.id??'')
    onDirtyChange?.(false)
  }
  const discardChanges=async()=>{
    if(savingRef.current){feedback.info('Tunggu penyimpanan layanan selesai.','catalog-save');return false}
    if(!dirty)return true
    if(!await confirmDialog('Batalkan perubahan layanan?', 'Perubahan layanan dan harga belum disimpan. Buang perubahan dan gunakan data terakhir yang tersimpan?', 'Buang perubahan'))return false
    clearDraft();feedback.info('Perubahan layanan dan harga dibatalkan.','catalog-draft');return true
  }
  const closeEditor=async()=>{if(savingRef.current)return;if(await discardChanges())setEditorOpen(false)}
  const detailService = detailServiceId ? storedServices.find(service => service.id === detailServiceId) ?? services.find(service => service.id === detailServiceId) : undefined
  useBackLayer(!!detailService && !editorOpen, () => setDetailServiceId(null))
  useBackLayer(editorOpen,()=>{void closeEditor()})
  useServiceDraftNavigation(dirty,native,()=>savingRef.current,discardChanges,focus!=='papers')
  const [previewQuantity,setPreviewQuantity]=useState('100')
  const [previewSide,setPreviewSide]=useState<'single'|'duplex'>('single')
  const tierKey=(selectedService?.id??'')+'|'+paper
  const storedTiers=rate.tiers.map((tier,index)=>({...tier,maximumQuantity:tier.maximumQuantity===undefined?(rate.tiers[index+1]?.minimumQuantity?rate.tiers[index+1]!.minimumQuantity-1:null):tier.maximumQuantity}))
  const tiers=tierDraft?.key===tierKey?tierDraft.tiers:storedTiers.length?storedTiers:touchedTierKeys.has(tierKey)?[]:initialWholesaleRanges(selectedService?.kind!=='unit',rate.price,rate.duplexPrice)
  const previewTiers=selectedService?.volumePricingEnabled?tiers:[]
  const previewService=selectedService?selectedService.itemType?{...selectedService,...rate,tiers:previewTiers}:{...selectedService,paperPricing:{...selectedService.paperPricing,[paper]:{...rate,tiers:previewTiers}}}:undefined
  const preview=previewService&&previewTiers.every(t=>Number.isFinite(t.price)&&(selectedService?.kind==='unit'||Number.isFinite(t.duplexPrice)))?itemCalculation({...fresh(previewService.id,paper),mode:'sheets',quantity:selectedService?.kind==='unit'||previewSide==='single'?previewQuantity:'0',doubleQuantity:previewSide==='duplex'?previewQuantity:'0'},[previewService]):null
  const tierIssues=selectedService?validateTiers(tiers,selectedService.kind!=='unit'):[]
  const saveChanges=async()=>{
    if(savingRef.current||!dirty)return
    const invalidRate=Object.entries(rateErrors).find(([,message])=>!!message)
    if(invalidRate){const [id,paperName]=invalidRate[0].split('|');if(id){setCatalogGroup(catalogGroupOf(services.find(s=>s.id===id)));setSelectedId(id)}if(id&&paperName)setPaperSelections(current=>({...current,[id]:paperName}));setError(invalidRate[1]);feedback.error(invalidRate[1],'catalog-validation');return}
    const issue=serviceDraftIssue(services,storedServices)
    if(issue){setCatalogGroup(catalogGroupOf(services.find(s=>s.id===issue.serviceId)));setSelectedId(issue.serviceId);if(issue.paper)setPaperSelections(current=>({...current,[issue.serviceId]:issue.paper!}));setError(issue.message);feedback.error(issue.message,'catalog-validation');return}
    if(baseServices.current&&!sameServices(baseServices.current,storedServices)){const message='Daftar layanan berubah dari proses lain. Batalkan draft lalu buka kembali data terbaru sebelum menyimpan.';setError(message);feedback.error(message,'catalog-validation');return}
    savingRef.current=true;setSaving(true)
    try{
      const edited=services.find(service=>service.id===selectedId)
      if(!edited)return
      const next=storedServices.some(service=>service.id===selectedId)?storedServices.map(service=>service.id===selectedId?edited:service):[...storedServices,edited]
      if(await updateCatalog(next,paperSizes)){setEditorOpen(false);automaticCodeIds.current.clear();setServiceDraft(null);baseServices.current=null;setTierDraft(null);setRateDrafts({});setRateErrors({});setTouchedTierKeys(new Set());setError('');setTierMessage('Perubahan layanan dan harga berhasil disimpan.');onDirtyChange?.(false);feedback.success('Perubahan layanan dan harga berhasil disimpan.','catalog-save')}
      else {setError('Perubahan belum tersimpan. Periksa pesan kesalahan lalu coba lagi.');feedback.error('Layanan gagal disimpan. Draft tetap tersedia untuk diperbaiki atau dicoba lagi.','catalog-save')}
    }catch(reason){setError(`Perubahan belum tersimpan: ${String(reason)}`);feedback.error('Layanan gagal disimpan. Draft tetap tersedia.','catalog-save')}
    finally{savingRef.current=false;setSaving(false)}
  }

  const updateService = (patch: Partial<Service>) => {
    if (!selectedService||savingRef.current) return
    if('code' in patch)automaticCodeIds.current.delete(selectedService.id)
    else if(patch.itemType&&automaticCodeIds.current.has(selectedService.id))patch={...patch,code:uniqueServiceCode(patch.itemType==='goods'?'ATK':'JASA',services.filter(s=>s.id!==selectedService.id))}
    else if(!selectedService.itemType&&automaticCodeIds.current.has(selectedService.id)&&('name' in patch||'kind' in patch)){
      const next={...selectedService,...patch}
      patch={...patch,code:uniqueServiceCode(defaultServiceCode(next,paperSizes.map(p=>p.name)),services.filter(s=>s.id!==selectedService.id))}
    }
    if(patch.volumePricingEnabled===true&&!rate.tiers.length){setTouchedTierKeys(current=>new Set(current).add(tierKey));const initial=initialWholesaleRanges(selectedService.kind!=='unit',rate.price,rate.duplexPrice);patch=selectedService.itemType?{...patch,tiers:initial}:{...patch,paperPricing:{...selectedService.paperPricing,[paper]:{...rate,tiers:initial}}}}
    if(patch.volumePricingEnabled===false){patch=discardIncompleteWholesaleDraft({...selectedService,...patch},storedServices.find(service=>service.id===selectedId));setTierDraft(null)}
    if(patch.kind){setTierDraft(null);if(patch.kind==='unit'){setRateDrafts(current=>Object.fromEntries(Object.entries(current).filter(([key])=>!(key.startsWith(selectedId+'|')&&key.endsWith('|duplexPrice')))));setRateErrors(current=>Object.fromEntries(Object.entries(current).filter(([key])=>!(key.startsWith(selectedId+'|')&&key.endsWith('|duplexPrice')))))}}
    stageServices(services.map(service => service.id === selectedService.id ? patch.kind==='unit'?unitServiceDraft({ ...service, ...patch }):{ ...service, ...patch } : service))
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
    updateService(selectedService.itemType?{...completeInitialPrice(selectedService,field),[field]:next,tiers:syncFirstTierRate(rate.tiers,field,next)}:{ ...completeInitialPrice(selectedService,field,paper), paperPricing: { ...selectedService.paperPricing, [paper]: { ...rate, [field]: next, tiers: syncFirstTierRate(rate.tiers,field,next) } } })
  }
  const updateTiers = (tiers: Service['tiers']) => {
    if(!selectedService||savingRef.current)return
    setTouchedTierKeys(current=>new Set(current).add(tierKey))
    setRateDrafts(current=>Object.fromEntries(Object.entries(current).filter(([key])=>!key.startsWith(tierKey+'|'))))
    setRateErrors(current=>Object.fromEntries(Object.entries(current).filter(([key])=>!key.startsWith(tierKey+'|'))))
    setTierDraft({key:tierKey,tiers});setTierMessage('');setError('')
    stageServices(services.map(service=>service.id===selectedId?selectedService.itemType?{...service,...completeInitialTierPrices(service,tiers,''),...baseRateFromFirstTier(rate,tiers,false)}:{...service,...completeInitialTierPrices(service,tiers,paper),paperPricing:{...service.paperPricing,[paper]:baseRateFromFirstTier(rate,tiers,service.kind!=='unit')}}:service))
  }
  const markTier=(index:number,field:string)=>setTierTouched(current=>new Set(current).add(tierKey+'|'+index+'|'+field))
  const updateRange=(index:number,patch:Partial<Service['tiers'][number]>)=>updateTiers(changeWholesaleRange(tiers,index,patch))
  const updatePaperSizes = (next: PaperSize[]) => { void updateCatalog(storedServices, next) }
  const addService = async (group:CatalogGroup=catalogGroup) => {
    if(creatingRef.current||savingRef.current)return
    creatingRef.current=true
    try {
      if(!await leaveRangeEditor())return
      setCreating(true)
      const next=newEditorService(services,group==='items'?'goods':undefined)
      setCatalogGroup(group)
      stageServices([...services,next])
      automaticCodeIds.current.add(next.id)
      setPaperSelections(current=>({...current,[next.id]:serviceEditorPaper(next,paperSizes)}))
      pendingNameFocus.current = next.id
      setEditorOpen(true)
      setSelectedId(next.id);setQuery('');setTierMessage('');setError('')
      feedback.info('Layanan baru siap diisi. Tekan Simpan perubahan untuk menerapkannya.','catalog-draft')
    } finally {creatingRef.current=false;setCreating(false)}
  }
  const deleteService = async (target: Service) => {
    if(creatingRef.current||deletingRef.current||savingRef.current)return
    deletingRef.current=true
    try {
      const blocked=serviceDeletionBlock(storedServices.find(service=>service.id===target.id)??target,transactions,invoiceSessionStore.current)
      if(blocked){await notifyDialog('Layanan belum bisa dihapus',blocked);return}
      if(!await confirmDialog('Hapus layanan?', 'Hapus layanan "'+target.name+'" ('+target.code+') beserta tarif dan harga grosirnya dari daftar?', 'Hapus layanan'))return
      setDeleting(true)
      if(!await updateCatalog(storedServices.filter(service=>service.id!==target.id),paperSizes)){feedback.error('Layanan gagal dihapus. Coba lagi.','catalog-delete');return}
      setSelectedId(activeServices.find(service=>service.id!==target.id)?.id??'')
      if(detailServiceId===target.id)setDetailServiceId(null)
      setTierDraft(null);setTierMessage('');setError('')
      setRateDrafts(current=>Object.fromEntries(Object.entries(current).filter(([key])=>!key.startsWith(target.id+'|'))))
      setRateErrors(current=>Object.fromEntries(Object.entries(current).filter(([key])=>!key.startsWith(target.id+'|'))))
      feedback.success('Layanan berhasil dihapus.','catalog-delete')
    } finally {setDeleting(false);deletingRef.current=false}
  }
  const addPaper = async () => {
    const name = await inputDialog('Tambah ukuran kertas', 'Nama ukuran kertas baru')
    if (!name?.trim()) return
    if (paperSizes.some(item => item.name.toLowerCase() === name.trim().toLowerCase())) { void notifyDialog('Ukuran sudah ada', 'Gunakan nama ukuran kertas yang berbeda.'); return }
    updatePaperSizes([...paperSizes, { id: `custom-${Date.now()}`, name: name.trim(), active: true, favorite: false, default: false }])
    setPaper(name.trim())
  }

  const listPrice=(service:Service)=>{
    if(initialPriceMissing(service,'price')||(service.kind!=='unit'&&initialPriceMissing(service,'duplexPrice')))return 'Harga belum diisi'
    const chosen=serviceEditorPaper(service,paperSizes),value=serviceForPaper(service,chosen)
    const money=(amount:number)=>'Rp'+amount.toLocaleString('id-ID')
    return service.kind==='unit'?`${money(value.price)} / ${service.unit}`:`${chosen} · ${money(value.price)} satu sisi · ${money(value.duplexPrice??0)} dua sisi`
  }

  const serviceTypeLabel = (service: Service) => service.itemType === 'goods' ? 'Barang ATK' : service.itemType === 'service' ? 'Jasa' : service.kind === 'copy' ? 'Fotokopi' : service.kind === 'print' ? 'Print' : 'Satuan'
  const detailPanel = detailService && !editorOpen ? createPortal(<ModalBackdrop className="preview-overlay service-editor-overlay" onDismiss={() => setDetailServiceId(null)}><section className="preview-paper service-editor-modal service-detail-modal" role="dialog" aria-modal="true" aria-label={`Detail layanan ${detailService.name}`}>
    <header className="service-modal-heading">
      <div className="service-detail-heading-main">
        <span className="service-list-mark"><ServiceIcon service={detailService}/></span>
        <div className="service-detail-heading-copy">
          <h2>{detailService.name}</h2>
          <p>{detailService.code} · {detailService.unit}</p>
        </div>
      </div>
      <Button variant="outline" className="service-detail-close" aria-label="Tutup detail layanan" onClick={() => setDetailServiceId(null)}><X size={16}/></Button>
    </header>
    <div className="service-modal-body service-detail-body">
      <section className="service-form-section">
        <div className="service-detail-badges">
          {(detailService.favorite ?? favoriteServiceIds.includes(detailService.id)) && <span className="badge blue">Favorit</span>}
          <span className="badge gray">{serviceTypeLabel(detailService)}</span>
        </div>
        <h4>Informasi layanan</h4>
        <dl className="service-detail-grid">
          <div><dt>Nama layanan</dt><dd>{detailService.name}</dd></div>
          <div><dt>Kode layanan</dt><dd>{detailService.code}</dd></div>
          <div><dt>{detailService.itemType ? 'Jenis barang / jasa' : 'Jenis perhitungan'}</dt><dd>{serviceTypeLabel(detailService)}</dd></div>
          <div><dt>Satuan</dt><dd>{detailService.unit}</dd></div>
        </dl>
      </section>
      <section className="service-form-section">
        <h4>{detailService.itemType ? 'Harga satuan & grosir' : 'Daftar tarif & grosir'}</h4>
        {detailService.itemType ? (
          <div className="service-detail-rates">
            <article className="service-detail-rate-card">
              <div className="service-detail-rate-head"><strong>Harga satuan</strong><span>{detailService.unit}</span></div>
              <div className="service-detail-rate-values"><span>Tarif dasar: <strong>{initialPriceMissing(detailService, 'price') ? 'Belum diisi' : rupiah(detailService.price)}</strong></span></div>
              {detailService.volumePricingEnabled && detailService.tiers.length > 0 && (
                <div className="service-detail-tiers">
                  <div className="service-detail-tier-labels"><span>Jumlah</span><span>Harga satuan</span></div>
                  {detailService.tiers.map((tier, index) => (
                    <div key={index}><span>{tier.minimumQuantity}–{tier.maximumQuantity ?? 'tanpa batas'} {detailService.unit}</span><span>{rupiah(tier.price)}</span></div>
                  ))}
                </div>
              )}
            </article>
          </div>
        ) : (
          <div className="service-detail-rates">
            {(Object.keys(detailService.paperPricing ?? {}).length ? Object.keys(detailService.paperPricing!) : [serviceEditorPaper(detailService, paperSizes)]).map(paperName => {
              const entry = serviceForPaper(detailService, paperName)
              return (
                <article className="service-detail-rate-card" key={paperName}>
                  <div className="service-detail-rate-head"><strong>{paperLabel(paperName)}</strong>{detailService.volumePricingEnabled && (entry.tiers?.length ?? 0) > 0 && <span className="badge blue">Grosir aktif</span>}</div>
                  <div className="service-detail-rate-values">
                    <span>{detailService.kind === 'unit' ? 'Tarif dasar' : 'Satu sisi'}: <strong>{initialPriceMissing(detailService, 'price') && !detailService.paperPricing?.[paperName] ? 'Belum diisi' : rupiah(entry.price)}</strong></span>
                    {detailService.kind !== 'unit' && <span>Dua sisi: <strong>{initialPriceMissing(detailService, 'duplexPrice') && !detailService.paperPricing?.[paperName] ? 'Belum diisi' : rupiah(entry.duplexPrice ?? 0)}</strong></span>}
                  </div>
                  {detailService.volumePricingEnabled && (entry.tiers?.length ?? 0) > 0 && (
                    <div className={`service-detail-tiers ${detailService.kind!=='unit'?'service-detail-tiers-duplex':''}`}>
                      <div className="service-detail-tier-labels"><span>Jumlah</span><span>{detailService.kind==='unit'?'Harga satuan':'Satu sisi'}</span>{detailService.kind!=='unit'&&<span>Dua sisi</span>}</div>
                      {entry.tiers!.map((tier, index) => (
                        <div key={index}>
                          <span>{tier.minimumQuantity}–{tier.maximumQuantity ?? 'tanpa batas'} {detailService.unit}</span>
                          <span>{rupiah(tier.price)}</span>{detailService.kind!=='unit'&&<span>{rupiah(tier.duplexPrice??0)}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
    <div className="service-detail-actions">
      <Button variant="outline" onClick={() => setDetailServiceId(null)}>Tutup</Button>
      <Button variant="default" intent="edit" emphasis="primary" disabled={creating || deleting || saving} onClick={() => { setDetailServiceId(null); clearDraft(); setSelectedId(detailService.id); setCatalogGroup(catalogGroupOf(detailService)); setEditorOpen(true) }}><Pencil size={15}/>Edit layanan</Button>
    </div>
  </section></ModalBackdrop>, document.body) : null

  const catalogActions = <div className="settings-form-actions service-catalog-actions">
      <p role="status">{saving?'Sedang menyimpan layanan dan harga...':dirty?'Perubahan belum disimpan. Tekan Simpan perubahan untuk menerapkan.':tierMessage||'Perubahan layanan dan harga diterapkan setelah disimpan.'}</p>
      <div className="action-group"><Button variant="outline" disabled={saving} onClick={()=>void closeEditor()}>Batal</Button><Button disabled={!dirty||saving} aria-busy={saving} onClick={()=>void saveChanges()}>{saving?'Menyimpan...':'Simpan perubahan'}</Button></div>
      {error&&!selectedService&&<FieldFeedback>{error}</FieldFeedback>}
    </div>

  const editorPanel = editorOpen&&selectedService ? createPortal(<ModalBackdrop className="preview-overlay service-editor-overlay" onDismiss={()=>void closeEditor()}><section id="service-catalog-editor" className="preview-paper settings-service-page service-editor-panel service-editor-modal" role="dialog" aria-modal="true" aria-label="Edit layanan dan harga"><header className="service-modal-heading"><h2>{storedServices.some(s=>s.id===selectedId)?'Edit layanan':'Tambah layanan'}</h2><Button variant="outline" aria-label="Tutup editor layanan" disabled={saving} onClick={()=>void closeEditor()}><X size={16}/></Button></header>

      <div className="service-modal-body"><fieldset disabled={creating||deleting||saving} className="service-editor-form">        <section className="service-form-section"><h4>Informasi layanan</h4><div className="service-form-grid"><label className="field"><span>Nama layanan</span><input ref={serviceNameRef} value={selectedService.name} onChange={event => updateService({ name: event.target.value })}/></label><label className="field"><span>Kode layanan</span><input value={selectedService.code} onChange={event => updateService({ code: event.target.value })}/></label><label className="field"><span>{selectedService.itemType?'Jenis barang / jasa':'Jenis perhitungan'}</span>{selectedService.itemType?<ChoiceSelect label="Jenis barang atau jasa" value={selectedService.itemType} onValueChange={value=>updateService({itemType:value as 'goods'|'service',category:value==='goods'?'ATK':'Jasa tambahan',unit:selectedService.unit==='pcs'||selectedService.unit==='jasa'?(value==='goods'?'pcs':'jasa'):selectedService.unit})} options={[{value:'goods',label:'Barang ATK'},{value:'service',label:'Jasa'}]}/>:<ChoiceSelect label="Jenis layanan" value={selectedService.kind} onValueChange={value=>{const kind=value as Service['kind'];updateService({kind,unit:kind==='unit'?'layanan':'lembar'})}} options={[{value:'copy',label:'Fotokopi',description:'Tarif satu sisi dan dua sisi'},{value:'print',label:'Print',description:'Tarif satu sisi dan dua sisi'},{value:'unit',label:'Satuan',description:'Jilid, laminasi, scan, dan lainnya'}]}/>}<small>{selectedService.itemType?'Barang dan jasa memakai harga per satuan.':selectedService.kind==='unit'?'Harga satuan memakai satu tarif. Pilih Fotokopi atau Print untuk mengatur tarif satu sisi dan dua sisi.':'Tarif satu sisi dan dua sisi dapat diatur terpisah.'}</small></label><label className="field"><span>Satuan</span><input value={selectedService.unit} onChange={event => updateService({ unit: event.target.value })}/></label></div><label className="service-favorite-control"><span><Star size={16}/>Tampilkan sebagai layanan favorit</span><input type="checkbox" checked={selectedService.favorite ?? favoriteServiceIds.includes(selectedService.id)} onChange={event => updateService({ favorite: event.target.checked })}/></label></section>

        <section className="service-form-section"><div className="service-rate-heading"><div><h4>{selectedService.itemType?'Harga satuan':'Harga layanan'}</h4><p>{selectedService.itemType?`Harga untuk setiap ${selectedService.unit}. Otomatis dipakai saat ditambahkan ke nota.`:<>Tarif {paper} khusus untuk layanan ini. Ukuran lain diatur terpisah.</>}</p></div></div><div className={`service-rate-fields ${selectedService.kind==='unit'?'service-rate-fields-unit':''}`}>{!selectedService.itemType&&<label className="field service-rate-paper"><span>Ukuran kertas</span><ChoiceSelect label="Ukuran kertas" value={paper} onValueChange={async value=>{if(!await leaveRangeEditor())return;setPaper(value);setError('');setTierMessage('')}} options={paperSizes.map(item=>({value:item.name,label:paperLabel(item.name)}))}/></label>}<label className="field"><span>{selectedService.itemType?'Harga satuan (Rp)':'Tarif satu sisi / dasar (Rp)'}</span><NumberInput aria-label="Tarif satu sisi atau dasar" aria-invalid={!!rateErrors[tierKey+'|price']} min="0" step="1" value={rateDrafts[tierKey+'|price']??(initialPriceMissing(selectedService,'price')?'':(tierDraft?.key===tierKey&&tiers[0]?Number.isFinite(tiers[0].price)?String(tiers[0].price):'':String(rate.price)))} onChange={event => updateRate('price', event.target.value)}/>{rateErrors[tierKey+'|price']&&<FieldFeedback>{rateErrors[tierKey+'|price']}</FieldFeedback>}</label>{selectedService.kind !== 'unit' && <label className="field"><span>Tarif dua sisi (Rp)</span><NumberInput aria-label="Tarif dua sisi dasar" aria-invalid={!!rateErrors[tierKey+'|duplexPrice']} min="0" step="1" value={rateDrafts[tierKey+'|duplexPrice']??(initialPriceMissing(selectedService,'duplexPrice')?'':(tierDraft?.key===tierKey&&tiers[0]?Number.isFinite(tiers[0].duplexPrice)?String(tiers[0].duplexPrice):'':String(rate.duplexPrice??0)))} onChange={event => updateRate('duplexPrice', event.target.value)}/>{rateErrors[tierKey+'|duplexPrice']&&<FieldFeedback>{rateErrors[tierKey+'|duplexPrice']}</FieldFeedback>}</label>}</div>
        </section>
        <section className="service-form-section service-wholesale-section">
          <div ref={wholesaleRef} tabIndex={-1} className="service-volume-heading" aria-label="Pengaturan harga grosir"><div><h4>Harga grosir</h4></div><button data-action="neutral" type="button" role="switch" aria-label="Aktifkan harga grosir" aria-checked={selectedService.volumePricingEnabled} className={`switch ${selectedService.volumePricingEnabled ? 'on' : ''}`} onClick={() => updateService({ volumePricingEnabled: !selectedService.volumePricingEnabled })}><span/></button></div>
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
                  <td data-label="Aksi"><button data-action="destructive" type="button" className="pricing-delete" title={`Hapus rentang ${index + 1}`} aria-label={`Hapus tingkat harga ${index + 1}`} onClick={() => updateTiers(tiers.filter((_, currentIndex) => currentIndex !== index))}><Trash2 size={16} aria-hidden="true"/></button></td>
                </tr>{(rowMessages.length>0||rowWarnings.length>0)&&<tr className="pricing-mobile-feedback-row"><td className="pricing-feedback-desktop-cell" colSpan={selectedService.kind==='unit'?4:5}>{rowMessages.length>0&&<FieldFeedback>{rowMessages.map(message=><span className="pricing-row-message" key={message}>{message}</span>)}</FieldFeedback>}{rowWarnings.length>0&&<FieldFeedback tone="warning">{rowWarnings.map(message=><span className="pricing-row-message" key={message}>{message}</span>)}</FieldFeedback>}</td><td className="pricing-feedback-mobile-cell" colSpan={selectedService.kind==='unit'?3:4}>{rowMessages.length>0&&<FieldFeedback>{rowMessages.map(message=><span className="pricing-row-message" key={message}>{message}</span>)}</FieldFeedback>}{rowWarnings.length>0&&<FieldFeedback tone="warning">{rowWarnings.map(message=><span className="pricing-row-message" key={message}>{message}</span>)}</FieldFeedback>}</td></tr>}</Fragment>
              })}</tbody>
            </table></div>
            {!tiers.length && <p className="pricing-empty">Belum ada tingkat harga. Tambahkan tingkat pertama mulai dari kuantitas 1.</p>}
            <div className="service-tier-actions"><Button variant="outline" onClick={()=>updateTiers([...tiers,{minimumQuantity:(tiers.at(-1)?.maximumQuantity??tiers.at(-1)?.minimumQuantity??0)+1,maximumQuantity:null,price:Number.NaN,...(selectedService.kind!=='unit'?{duplexPrice:Number.NaN}:{})}])}><Plus size={15} className="pricing-add-icon" aria-hidden="true"/>Tambah rentang</Button></div>
            {tierDraft?.key===tierKey&&tierIssues.some(issue=>!issue.field.endsWith('.price')&&!issue.field.endsWith('.duplexPrice'))&&<FieldFeedback>{tierIssues.find(issue=>!issue.field.endsWith('.price')&&!issue.field.endsWith('.duplexPrice'))!.message}</FieldFeedback>}


          </>}

        </section>
        {<Disclosure key={selectedService.id+'preview'} className="service-preview-disclosure" title="Simulasi tarif grosir"><div className="pricing-preview"><label className="field"><span>Jumlah uji (lembar / satuan)</span><NumberInput aria-label="Jumlah uji harga" min="1" step="1" value={previewQuantity} onChange={e=>setPreviewQuantity(e.target.value)}/></label>{selectedService.kind!=='unit'&&<label className="field"><span>Sisi uji</span><ChoiceSelect label="Sisi uji" value={previewSide} onValueChange={value=>setPreviewSide(value as typeof previewSide)} options={[{value:'single',label:'Satu sisi'},{value:'duplex',label:'Dua sisi'}]}/></label>}<div role="status">{preview?<>Tarif {preview.tierMinimumQuantity===null?'dasar':'grosir'}: Rp{(previewSide==='duplex'&&selectedService.kind!=='unit'?preview.duplexUnitPrice??0:preview.unitPrice).toLocaleString('id-ID')} / satuan. <strong>Total Rp{preview.total.toLocaleString('id-ID')}</strong></>:tiers.some(t=>!Number.isFinite(t.price)||(selectedService.kind!=='unit'&&!Number.isFinite(t.duplexPrice)))?'Isi tarif untuk mencoba perhitungan.':'Periksa jumlah dan rentang harga.'}</div></div></Disclosure>}

      </fieldset>
      {error && <FieldFeedback>{error}</FieldFeedback>}</div>
      {catalogActions}
    </section></ModalBackdrop>,document.body) : null

  const servicesPanel = <div className="service-management-workspace catalog-list-workspace">
      <div className="catalog-shared-filters"><label className="service-search"><Search size={16}/><input aria-label="Cari layanan" placeholder="Cari nama atau kode" value={query} onChange={event=>setQuery(event.target.value)}/></label><div className="service-filter-tabs" role="group" aria-label="Kelompok layanan">{catalogGroups.map(group=><button data-action="neutral" type="button" key={group.id} aria-pressed={catalogGroup===group.id} onClick={()=>setCatalogGroup(group.id)}>{group.label}</button>)}</div></div>
    <div className="catalog-group-columns">{catalogGroups.filter(group=>group.id===catalogGroup).map(group=>{
      const entries=services.filter(service=>catalogGroupOf(service)===group.id).filter(service=>`${service.name} ${service.code}`.toLocaleLowerCase('id-ID').includes(query.toLocaleLowerCase('id-ID')))
      return <section className="service-list-panel catalog-group-panel" key={group.id} aria-label={group.label}>
        <div className="service-list-heading"><div><h3>{group.id==='items'?'Barang ATK / Jasa':'Layanan fotokopi / print'}</h3><p>{entries.length} item</p></div><Button variant="outline" aria-label={group.id==='items'?'Tambah barang atau jasa':'Tambah layanan'} disabled={creating||deleting||saving} onClick={()=>void addService(group.id)}><FilePlus2 size={15}/>{creating?'Menambah...':'Tambah'}</Button></div>
        <div className="catalog-service-rows" role="list" aria-label={group.label}>{entries.map(service=><Fragment key={service.id}><div role="listitem" tabIndex={0} className={`catalog-service-row ${(editorOpen&&selectedId===service.id)||detailServiceId===service.id?'selected':''}`} onClick={event=>{if(!(event.target as Element).closest('button'))setDetailServiceId(service.id)}} onKeyDown={event=>{if(event.target===event.currentTarget&&(event.key==='Enter'||event.key===' ')){event.preventDefault();setDetailServiceId(service.id)}}}>
          <div className="catalog-service-select"><span className="service-list-mark"><ServiceIcon service={service}/></span><span className="catalog-service-copy"><strong>{service.name}</strong><small>{service.code} · {service.unit}</small><small>{listPrice(service)}</small></span></div>
          <div className="catalog-service-side">
            <div className="catalog-service-actions">
              <Button variant="outline" intent="edit" className="icon-button catalog-edit-button" aria-label={`Edit ${service.name}`} title={`Edit ${service.name}`} disabled={creating||deleting||saving} onClick={event=>{event.stopPropagation();setDetailServiceId(null);clearDraft();setSelectedId(service.id);setCatalogGroup(group.id);setEditorOpen(true)}}><Pencil size={15} aria-hidden="true"/></Button>
              <button data-action="destructive" type="button" className="icon-button catalog-delete-button" aria-label={`Hapus ${service.name}`} title={`Hapus ${service.name}`} disabled={creating||deleting||saving} onClick={event=>{event.stopPropagation();void deleteService(service)}}><Trash2 size={15} aria-hidden="true"/></button>
            </div>
          </div>
        </div></Fragment>)}</div>
        {!entries.length&&<p className="service-list-empty">Belum ada item yang cocok.</p>}
      </section>
    })}</div>


  </div>

  const paperPanel = <section className="paper-settings-panel"><div className="paper-settings-heading"><div><h3>Ukuran kertas</h3><p>Atur ukuran yang tersedia dan pilihan utama untuk transaksi.</p></div></div><div className="paper-format-preference"><div className="paper-format-heading"><span>Format ukuran kertas</span><Button variant="outline" className="paper-format-add" onClick={addPaper}>Tambah ukuran</Button></div><label className="field"><span className="sr-only">Format ukuran kertas</span><ChoiceSelect label="Format ukuran kertas" value={settings.preferences.paperDimensionUnit??'mm'} onValueChange={value=>{void updateSettings({...settings,preferences:{...settings.preferences,paperDimensionUnit:value as 'mm'|'cm'}})}} options={[{value:'mm',label:'Milimeter (mm)',description:'Contoh: '+paperDimensionsLabel('A4','mm')},{value:'cm',label:'Sentimeter (cm)',description:'Contoh: '+paperDimensionsLabel('A4','cm')}]}/></label><p className="settings-help">Berlaku untuk tampilan pilihan ukuran di seluruh aplikasi. Ukuran kertas dan tarif tetap sama.</p></div><div className="paper-settings-list">{paperSizes.map(item => <article className="paper-settings-row" key={item.id}><span className="paper-size-icon"><FilePlus2 size={17}/></span><strong>{item.name}{paperDimensionsLabel(item.name,settings.preferences.paperDimensionUnit??'mm')&&<small className="paper-size-dimensions">{paperDimensionsLabel(item.name,settings.preferences.paperDimensionUnit??'mm')}</small>}</strong><label><input type="checkbox" checked={item.active} onChange={event => updatePaperSizes(paperSizes.map(paperItem => paperItem.id === item.id ? { ...paperItem, active: event.target.checked } : paperItem))}/> Aktif</label><button data-action="neutral" type="button" className="icon-button" aria-label={`Favorit ${item.name}`} aria-pressed={item.favorite} title="Favorit" onClick={() => updatePaperSizes(paperSizes.map(paperItem => paperItem.id === item.id ? { ...paperItem, favorite: !paperItem.favorite } : paperItem))}><Star size={17} fill={item.favorite ? '#f59e0b' : 'none'} color={item.favorite ? '#f59e0b' : '#94a3b8'} /></button><label><input type="radio" name="default-paper" checked={item.default} onChange={() => updatePaperSizes(paperSizes.map(paperItem => ({ ...paperItem, default: paperItem.id === item.id })))}/> Utama</label></article>)}</div></section>

  return <div data-unsaved={dirty||saving} className={`settings-service-page ${focus === 'all' ? 'page-content standalone-services-page' : ''}`}>
    {focus === 'all' && <div className="page-heading"><div><div className="eyebrow">{native ? 'LAYANAN & HARGA' : 'MODE DEMO'}</div><h1>Daftar layanan</h1><p>Atur layanan, kertas, dan tarif nota.</p></div><PageBackButton fallback="/pengaturan"/></div>}
    {focus !== 'papers' && servicesPanel}
    {focus !== 'papers' && detailPanel}
    {focus !== 'papers'&&editorPanel}

    {focus !== 'services' && paperPanel}
  </div>
}
