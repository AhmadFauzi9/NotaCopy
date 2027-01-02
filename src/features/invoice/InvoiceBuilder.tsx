import {ManualInvoiceFields} from './ManualInvoiceFields'
import {ManualInvoiceSummary} from './ManualInvoiceSummary'
import './manual-invoice.css'
import {PageBackButton} from '../../components/ui/page-back-button'
import {catalogGroups,catalogGroupOf} from '../../domain/catalogGroups'
import {ModalBackdrop} from '../../components/ui/modal-backdrop'
import {canEditTransaction} from '../../domain/transactionPolicy'
import {deferredOrderStatus,operationalOrderStatus} from '../../domain/orderStatus'
import {InvoiceItemService} from './InvoiceItemService'
import { CustomItemDialog } from './CustomItemDialog'
import { createCustomItem, replaceCustomItemService, type CustomItemInput } from '../../domain/customItem'
import {useBackLayer} from '../../components/ui/useBackLayer'
import { savedDiscountInput } from '../../domain/discountPresentation'
import {changeItemPages,paymentsAfterEdit} from '../../domain/transactionEditing'
import { customerNameError } from '../../domain/customerRequirement'
import { FieldFeedback } from '../../components/ui/field-feedback'
import { ServicePaperField } from '../../components/ui/service-paper-field'
import { usePaperLabel } from '../../components/ui/use-paper-label'
import { servicePaper } from '../../domain/servicePaper'
import { AppSelect } from '../../components/ui/app-select'
import { confirmFreePrices } from '../../platform/confirmFreePrices'
import { hasReadyService, needsFreeConfirmation } from '../../domain/pricingReadiness'
import { confirmDialog, notifyDialog } from '../../platform/appDialog'
import { registerWindowCloseGuard } from '../../platform/windowCloseGuard'
import { NumberInput } from '../../components/ui/number-input'
import { printReceipt } from '../../platform/receiptPrint'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Banknote, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronUp, ClipboardList, Clock3, FileText, Info, MessageSquareText, PackageCheck, Percent, Plus, Printer, Search, UserRound, X } from 'lucide-react'
import { parseQuantityInput } from '../../domain/calculationEngine'
import { paid, total } from '../../domain/calculations'
import { fresh, itemCalculation, itemService } from '../../domain/invoiceCalculation'
import type { Customer, Discount, LineItem, Payment, Service, Transaction } from '../../domain/models'
import { favoriteServiceIds } from '../../repositories/mock/data'
import { rupiah } from '../../lib/format'
import { useDemo } from '../../state/demo-context'
import { Button } from '../../components/ui/button'
import { createReceiptDocument } from '../../domain/receiptDocument'
import { ReceiptView } from '../receipt/ReceiptView'
import { isAndroidNative, saveReceiptPdf, shareReceiptPdf } from '../../platform/receiptActions'
import { SidednessChoice } from '../../components/ui/SidednessChoice'
import type { InvoiceDraftItem, InvoiceSession } from '../../domain/invoiceSession'
import { invoiceSessionStore } from '../../repositories/InvoiceSessionRepository'
import { registerInvoiceBackGuard } from '../../platform/invoiceNavigationGuard'
import { SmartInputPanel } from '../smart-input/components/SmartInputPanel'
import { useChatViewport } from '../smart-input/components/useChatViewport'
import { readSmartSession, type SmartSession } from '../smart-input/domain/session'
import { smartEntitlement } from '../smart-input/domain/entitlements'

type DraftItem = InvoiceDraftItem
export function InvoiceBuilder() {
  const saving = useRef(false)
  const paperLabel=usePaperLabel()
  const [isSaving, setIsSaving] = useState(false)
  const committedFinal = useRef<Transaction | null>(null)
  const { save, saveAndGet, transactions, services, paperSizes, customers, saveCustomer, deactivateCustomer, settings, native, reportError, updateCatalog } = useDemo()
  const location = useLocation()
  const navigate = useNavigate()
  const calculatorItems = (location.state as {calculatorItems?: DraftItem[]}|null)?.calculatorItems
  const requested = (location.state as { transaction?: Transaction;calculatorItems?: DraftItem[] } | null)?.transaction
  const [restored] = useState(() => calculatorItems ? null : !requested || invoiceSessionStore.current?.editingId === requested.id || invoiceSessionStore.current?.requestId === requested.id ? invoiceSessionStore.current : null)
  const [requestId] = useState(() => restored?.requestId ?? requested?.id ?? `REQUEST-${crypto.randomUUID()}`)
  const editing = requested ? transactions.find(t => t.id === requested.id) ?? requested : transactions.find(t => t.id === restored?.editingId)
  const existingEditingId = editing && transactions.some(t => t.id === editing.id) ? editing.id : undefined
  const sessionClosed = useRef(false)
  const [items, setItems] = useState<DraftItem[]>(() => restored?.items ?? calculatorItems ?? (editing?.editorContext?.version === 1 ? editing.editorContext.items : undefined) ?? (editing ? editing.items.map(item => {
    const snapshot = item.calculation
    const kind = services.find(service => service.id === snapshot?.serviceId)?.kind ?? 'copy'
    const isLegacyManual = snapshot?.pricingSource === 'manual' && snapshot.singleSidedOverride === undefined && snapshot.doubleSidedOverride === undefined
    return {
      id: item.id ?? crypto.randomUUID(),
      itemName:item.itemName,
      serviceId: snapshot?.serviceId ?? 'copy',
      paperSize: item.paperSize ?? 'A4',
      mode: 'sheets',
      quantity: String(snapshot?.singleSidedSheets ?? item.quantity),
      doubleQuantity: String(snapshot?.doubleSidedSheets ?? 0),
      pages: '0',
      copies: '1',
      sidedness: 'single',
      manualSingle: snapshot?.singleSidedOverride !== undefined ? String(snapshot.singleSidedOverride) : isLegacyManual && kind !== 'unit' ? String(item.price) : '',
      manualDouble: snapshot?.doubleSidedOverride !== undefined ? String(snapshot.doubleSidedOverride) : isLegacyManual && kind !== 'unit' ? String(snapshot?.duplexUnitPrice ?? item.price) : '',
      manualUnit: snapshot?.singleSidedOverride !== undefined && kind === 'unit' ? String(snapshot.singleSidedOverride) : isLegacyManual && kind === 'unit' ? String(item.price) : '',
      discountType: savedDiscountInput(item.discountInput,item.discount??snapshot?.discountAmount??0,snapshot?.subtotal??item.quantity*item.price).type,
      discount: String(savedDiscountInput(item.discountInput,item.discount??snapshot?.discountAmount??0,snapshot?.subtotal??item.quantity*item.price).value),
    }
  }) : []))
  const [customer, setCustomer] = useState(restored?.customer ?? editing?.customer ?? '')
  const [customerId, setCustomerId] = useState(restored?.customerId ?? editing?.customerId ?? '')
  const [customerSearch, setCustomerSearch] = useState(restored?.customer ?? editing?.customer ?? '')
  const [customerForm, setCustomerForm] = useState(false)
  const [customerEditId, setCustomerEditId] = useState('')
  const [customerDraftName, setCustomerDraftName] = useState('')
  const [customerDraftPhone, setCustomerDraftPhone] = useState('')
  const [customerDraftKind, setCustomerDraftKind] = useState<Customer['kind']>('Pelanggan')
  const [notes, setNotes] = useState(restored?.notes ?? editing?.notes ?? '')
  const [deadline, setDeadline] = useState(restored?.deadline ?? editing?.deadline?.slice(0,16) ?? '')
  const [paidAmount, setPaidAmount] = useState(restored?.paidAmount ?? String(editing ? editing.payments.filter(p=>!p.cancelled).reduce((sum,p)=>sum+p.amount,0) : 0))
  const [method, setMethod] = useState<Payment['method']>(restored?.method ?? 'Tunai')
  const editingDiscount=savedDiscountInput(editing?.discountInput,editing?.discount??0,editing?total({...editing,discount:0}):0)
  const [invoiceDiscountType, setInvoiceDiscountType] = useState<Discount['type']>(restored?.invoiceDiscountType ?? editingDiscount.type)
  const [invoiceDiscount, setInvoiceDiscount] = useState(restored?.invoiceDiscount ?? String(editingDiscount.value))
  const [error, setError] = useState('')
  const [checkout, setCheckout] = useState(restored?.checkout ?? false)
  const [preview, setPreview] = useState(false)
  const [pdfMessage, setPdfMessage] = useState('')

  const [smartData,setSmartData] = useState<SmartSession>(() => readSmartSession(restored?.smartInput ?? editing?.editorContext?.smartInput))
  const [smartMode, setSmartMode] = useState(() => readSmartSession(restored?.smartInput ?? editing?.editorContext?.smartInput).entries.length > 0)
  const [orderStatus,setOrderStatus] = useState<Transaction['status']>(restored?.orderStatus ?? editing?.status ?? 'Selesai')
  const [recapOpen, setRecapOpen] = useState(false)
  const smartWorkspaceRef = useRef<HTMLElement>(null)
  useChatViewport(smartMode,smartWorkspaceRef)
  const [quickPaper] = useState(restored?.quickPaper ?? paperSizes.find(paper => paper.active && paper.default)?.name ?? paperSizes.find(paper => paper.active)?.name ?? '')
  const [composerServiceId, setComposerServiceId] = useState('')
  const [composerQuantity, setComposerQuantity] = useState('1')
  const [composerPages, setComposerPages] = useState('1')
  const [composerCopies, setComposerCopies] = useState('1')
  const [composerSidedness, setComposerSidedness] = useState<'single' | 'duplex'>('single')
  const [detailedCalculation, setDetailedCalculation] = useState(false)
  const [composerManualSingle, setComposerManualSingle] = useState('')
  const [composerManualDouble, setComposerManualDouble] = useState('')
  const [composerManualUnit, setComposerManualUnit] = useState('')
  const [priceEditorItemId, setPriceEditorItemId] = useState('')
  const [expandedItemId, setExpandedItemId] = useState(() => calculatorItems?.[0]?.id ?? '')
  const [collapsedManualItems,setCollapsedManualItems]=useState<Set<string>>(new Set())
  const [quickSearch,setQuickSearch]=useState('')
  const [customItemKey,setCustomItemKey]=useState<string|null>(null)
  const addCustomItem=async(input:CustomItemInput)=>{
    if(!customItemKey)return false
    if(items.length>=500)throw Error('Maksimal 500 item dalam satu nota.')
    const {service,item}=createCustomItem(input,customItemKey,services)
    const approved=await confirmFreePrices([item],[...services,service])
    if(!approved)return false
    if(input.saveToCatalog&&!await updateCatalog([...services,service],paperSizes))throw Error('Layanan belum berhasil disimpan. Item belum ditambahkan ke nota.')
    setItems(current=>current.some(entry=>entry.id===item.id)?current:[...current,approved[0]!])
    setExpandedItemId('')
    return true
  }
  const [customerPickerOpen, setCustomerPickerOpen] = useState(false)
  useEffect(() => {
    if (!customerPickerOpen) return
    const closeOutside = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('.customer-picker')) setCustomerPickerOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [customerPickerOpen])
  const [customerAttempted,setCustomerAttempted]=useState(false)
  const [requestedDraft,setRequestedDraft]=useState(false)
  const customerError=customerAttempted?customerNameError(customer):null
  const hasCalculatorItems = useRef(!!calculatorItems?.length)
  useEffect(()=>{
    if(!hasCalculatorItems.current)return
    const frame=requestAnimationFrame(()=>{
      const input=document.querySelector<HTMLInputElement>('input[aria-label="Nama item 1"]')
      input?.scrollIntoView({block:'center',behavior:'smooth'})
      input?.focus({preventScroll:true})
    })
    return()=>cancelAnimationFrame(frame)
  },[])
  useEffect(()=>{
    if(checkout&&customerError)requestAnimationFrame(()=>{
      const input=document.querySelector<HTMLInputElement>('input[aria-label="Nama pelanggan"]')
      input?.focus();input?.scrollIntoView({block:'center',behavior:'smooth'})
    })
  },[checkout,customerError])
  const [optionalOpen, setOptionalOpen] = useState<'discount'|'notes'|'deadline'|null>(null)
  const [receiptToPreview, setReceiptToPreview] = useState<Transaction | null>(null)
  const [printAfterSave, setPrintAfterSave] = useState(false)
  const [previewDate] = useState(() => new Date())
  const fingerprint = JSON.stringify({ items, customer, customerId, notes, deadline, paidAmount, method, invoiceDiscountType, invoiceDiscount, quickPaper, smartData, orderStatus })
  const [baselineFingerprint] = useState(fingerprint)
  const dirty = !!restored?.dirty || fingerprint !== baselineFingerprint || (!existingEditingId && items.length > 0)
  const workspace = useMemo<InvoiceSession>(() => ({ version: 1, smartInput:smartData, orderStatus, requestId, ...(existingEditingId ? { editingId: existingEditingId } : {}), items, customer, customerId, notes, deadline, paidAmount, method, invoiceDiscountType, invoiceDiscount, quickPaper, checkout, dirty }), [requestId, existingEditingId, items, customer, customerId, notes, deadline, paidAmount, method, invoiceDiscountType, invoiceDiscount, quickPaper, checkout, dirty, smartData, orderStatus])
  const closeState=useRef({dirty,workspace})
  useEffect(()=>{closeState.current={dirty,workspace}},[dirty,workspace])
  useEffect(()=>{
    if(!native||isAndroidNative(native))return
    let disposed=false,cleanup:(()=>void)|undefined
    void import('@tauri-apps/api/window').then(async({getCurrentWindow})=>{
      if(disposed)return
      const unregister=await registerWindowCloseGuard(getCurrentWindow(),async()=>{
        if(sessionClosed.current||!closeState.current.dirty)return true
        if(!await confirmDialog('Tutup NotaCopy?', 'Nota belum disimpan. Input sementara akan dipulihkan saat aplikasi dibuka kembali.', 'Tutup aplikasi'))return false
        await invoiceSessionStore.stage(closeState.current.workspace)
        return true
      },()=>{void notifyDialog('Belum dapat menutup aplikasi', 'Input sementara belum tersimpan. Coba simpan draft terlebih dahulu.')})
      if(disposed)unregister();else cleanup=unregister
    }).catch(()=>{void notifyDialog('Konfirmasi tutup belum tersedia', 'Simpan draft sebelum menutup aplikasi.')})
    return()=>{disposed=true;cleanup?.()}
  },[native])
  useEffect(() => {
    if (sessionClosed.current || isSaving) return
    void invoiceSessionStore.stage(dirty || existingEditingId || items.length ? workspace : null)
      .catch(() => reportError('Perubahan sementara belum dapat diamankan. Simpan draft sebelum meninggalkan aplikasi.'))
  }, [workspace, dirty, existingEditingId, items.length, reportError, isSaving])
  useEffect(() => {
    let asking = false
    const leave = async () => {
      if (sessionClosed.current) return true
      if (asking) return false
      asking = true
      try {
        if (dirty && !await confirmDialog('Buang perubahan nota?', 'Perubahan nota belum disimpan. Tinggalkan halaman dan buang perubahan?', 'Buang perubahan')) return false
        sessionClosed.current = true
        await invoiceSessionStore.clear().catch(() => reportError('Sesi sebelumnya belum dapat dibersihkan. Periksa kembali nota saat membuka aplikasi.'))
        return true
      } finally { asking = false }
    }
    const linkGuard = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!link || link.target === '_blank' || event.ctrlKey || event.metaKey || event.button !== 0 || new URL(link.href).pathname === '/buat-nota' || sessionClosed.current) return
      event.preventDefault(); event.stopImmediatePropagation()
      const url = new URL(link.href)
      void leave().then(allowed => { if (allowed) navigate(url.pathname + url.search + url.hash) })
    }
    const unloadGuard = (event: BeforeUnloadEvent) => {
      // Browser melarang modal aplikasi saat tab ditutup; perlindungan sistem tetap diperlukan.
      if (dirty && !sessionClosed.current) { event.preventDefault(); event.returnValue = '' }
    }
    const entryIndex: unknown = window.history.state?.idx
    let restoringHistory = false
    const backGuard = (event: PopStateEvent) => {
      if (restoringHistory) { restoringHistory = false; return }
      if (sessionClosed.current) return
      event.stopImmediatePropagation()
      const nextIndex: unknown = event.state?.idx
      const destination = window.location.pathname + window.location.search + window.location.hash
      const delta = typeof entryIndex === 'number' && typeof nextIndex === 'number' ? entryIndex - nextIndex : 0
      if (delta) { restoringHistory = true; window.history.go(delta) }
      else window.history.replaceState(window.history.state, '', '/buat-nota')
      void leave().then(allowed => {
        if (!allowed) return
        if (delta) window.history.go(-delta)
        else navigate(destination, { replace:true })
      })
    }
    document.addEventListener('click', linkGuard, true)
    if(!native)window.addEventListener('beforeunload', unloadGuard)
    const unregisterBackGuard = registerInvoiceBackGuard(backGuard)
    return () => { document.removeEventListener('click', linkGuard, true); window.removeEventListener('beforeunload', unloadGuard); unregisterBackGuard() }
  }, [dirty, reportError, navigate, location.state, native])
  useBackLayer(checkout,()=>{if(!saving.current)setCheckout(false)})
  useBackLayer(customerForm,()=>setCustomerForm(false))
  useBackLayer(preview,()=>{setPreview(false);setPrintAfterSave(false);setReceiptToPreview(null)})
  const filteredCustomers = customers.filter(entry => entry.active && `${entry.name} ${entry.phone ?? ''}`.toLowerCase().includes(customerSearch.toLowerCase()))
  const selectedCustomer = customers.find(entry => entry.id === customerId)
  const favoriteServices = services.filter(entry => entry.active && (entry.favorite ?? favoriteServiceIds.includes(entry.id)))
  const composerService = services.find(entry => entry.id === composerServiceId) ?? favoriteServices[0] ?? services.find(entry => entry.active)
  const openCustomerForm = (entry?: Customer) => { setCustomerEditId(entry?.id ?? ''); setCustomerDraftName(entry?.name ?? customer.trim()); setCustomerDraftPhone(entry?.phone ?? ''); setCustomerDraftKind(entry?.kind ?? 'Pelanggan'); setCustomerForm(true) }
  const saveCustomerRecord = async () => {
    if (!customerDraftName.trim()) { setError('Nama pelanggan wajib diisi.'); return }
    const record: Customer = { id: customerEditId || crypto.randomUUID(), name: customerDraftName.trim(), phone: customerDraftPhone.trim() || undefined, kind: customerDraftKind, active: true }
    if (await saveCustomer(record)) { setCustomerId(record.id); setCustomer(record.name); setCustomerForm(false); setError('') }
  }
  const deactivateSelectedCustomer = async () => {
    if (!selectedCustomer || !await confirmDialog('Nonaktifkan pelanggan?', `Nonaktifkan ${selectedCustomer.name}? Histori transaksi tetap tersimpan.`, 'Nonaktifkan')) return
    if (await deactivateCustomer(selectedCustomer.id)) { setCustomerId(''); setCustomer(selectedCustomer.name); setError('') }
  }
  const calculated = useMemo(() => items.map(item => itemCalculation(item, services)), [items, services])
  const automaticCalculations = useMemo(() => items.map(item => itemCalculation({ ...item, manualSingle: '', manualDouble: '', manualUnit: '' }, services)), [items, services])
  const incompleteItems=calculated.some(result=>!result)
  const subtotal = calculated.reduce((sum, result) => sum + (result?.total ?? 0), 0)
  const disc = parseQuantityInput(invoiceDiscount)
  const overallDiscount = invoiceDiscountType === 'percent' ? Math.round(subtotal * disc / 100) : disc
  const grand = Math.max(0, subtotal - overallDiscount)
  const [paymentChoice,setPaymentChoice] = useState<'paid'|'partial'|'unpaid'>(() => Number(paidAmount) <= 0 ? 'unpaid' : Number(paidAmount) >= grand ? 'paid' : 'partial')
  const editingFinal=!!editing&&!editing.draft
  const recordedPaid=editingFinal?paid(editing):0
  const paidValue = editingFinal?recordedPaid:parseQuantityInput(paidAmount)
  const [paymentId]=useState(()=>crypto.randomUUID())
  const paymentSource=editing?{...editing,payments:editing.payments.map(p=>({...p})),items:editing.items.map(item=>({...item})),history:editing.history?.map(event=>({...event}))}:undefined
  const change = Math.max(0, paidValue - grand)
  const remaining = Math.max(0, grand - paidValue)
  const focusCustomerNameInput = () => {
    setCustomerPickerOpen(false)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const input=document.querySelector<HTMLInputElement>('input[aria-label="Nama pelanggan"]')
        if(input&&!input.value.trim())input.focus()
        else input?.closest<HTMLElement>('[role="dialog"]')?.focus({preventScroll:true})
      })
    })
  }
  const openCheckout = async () => {if(!items.length||incompleteItems)return;const approved=await confirmFreePrices(items,services);if(!approved)return;setItems(approved);const value=parseQuantityInput(paidAmount);setPaymentChoice(value>=grand?'paid':value<=recordedPaid?'unpaid':'partial');setCheckout(true);focusCustomerNameInput()}
  const draftPreviewTransaction: Transaction = {
    id: editing?.id ?? 'PRATINJAU', draftNumber:editing?.draftNumber, ...(customerId ? { customerId } : {}), ...(customer.trim() ? { customer: customer.trim() } : {}), ...(notes.trim() ? { notes: notes.trim() } : {}),
    date: previewDate.toISOString(), items: items.flatMap((item, index) => {
      const result = calculated[index]
      const service = itemService(item,services)
      return result && service ? [{ id: item.id, name: service.name, itemName:item.itemName?.trim()||undefined, quantity: result.quantity, price: result.unitPrice, paperSize: item.paperSize, calculation: result.snapshot, discountInput:{type:item.discountType,value:parseQuantityInput(item.discount)}, discount: result.discountAmount }] : []
    }), discountInput:{type:invoiceDiscountType,value:disc}, discount: overallDiscount, status: (!editing||editing.draft)?operationalOrderStatus(orderStatus):orderStatus, payments: paymentsAfterEdit(paymentSource,paidValue,grand,method,paymentId,previewDate.toISOString()), ...(!editing || editing.draft ? { draft: true } : {}),
  }
  const previewReceipt = createReceiptDocument(receiptToPreview ?? draftPreviewTransaction, settings)
  const patch = (id: string, data: Partial<DraftItem>) => { const nextService=services.find(s=>s.id===data.serviceId);if(nextService)data={...data,paperSize:servicePaper(nextService,paperSizes)}; setError(''); setItems(current => current.map(item => item.id === id ? { ...item, ...data } : item)) }
  const filtered = services.filter(service => service.active && `${service.name} ${service.code}`.toLowerCase().includes(quickSearch.toLowerCase())).sort((a,b)=>Number(b.favorite??favoriteServiceIds.includes(b.id))-Number(a.favorite??favoriteServiceIds.includes(a.id)))
  const addServiceItem = (service: Service) => {
    setError('')
    if(!hasReadyService(services,paperSizes)){setError('Atur minimal satu layanan dan tarif yang valid di Pengaturan > Layanan & harga.');return}
    const item = fresh(service.id, servicePaper(service,paperSizes))
    if(service.itemType){item.paperSize='';item.customService=structuredClone(service)}
    if (service.kind === 'unit') { item.mode = 'sheets'; item.quantity = '1' }
    else if (service.kind === 'copy') { item.mode = 'sheets'; item.quantity = '1'; item.doubleQuantity = '0' }
    else { item.mode = 'sheets'; item.quantity = '1'; item.doubleQuantity = '0' }
    setItems(current => [...current, item]); setExpandedItemId(item.id)
    requestAnimationFrame(() => {
      const input = document.querySelector<HTMLInputElement>(`[data-draft-item-id="${item.id}"] input[maxlength="160"]`)
      input?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      input?.focus({ preventScroll: true })
    })
  }

  const composerDraft = useMemo(() => {
    if (!composerService) return null
    const item = fresh(composerService.id, servicePaper(composerService,paperSizes,quickPaper))
    item.manualSingle = composerManualSingle
    item.manualDouble = composerManualDouble
    item.manualUnit = composerManualUnit
    if (composerService.kind === 'unit') {
      item.quantity = composerQuantity
    } else if (detailedCalculation) {
      item.mode = 'pages'; item.pages = composerPages; item.copies = composerCopies; item.sidedness = composerSidedness
    } else if (composerService.kind === 'copy') {
      item.mode = 'sheets'
      item.quantity = composerSidedness === 'single' ? composerQuantity : '0'
      item.doubleQuantity = composerSidedness === 'duplex' ? composerQuantity : '0'
    } else {
      item.mode = 'pages'
      item.pages = composerSidedness === 'duplex' ? String(parseQuantityInput(composerQuantity) * 2) : composerQuantity
      item.copies = '1'; item.sidedness = composerSidedness
    }
    return item
  }, [composerService, paperSizes, quickPaper, composerQuantity, composerPages, composerCopies, composerSidedness, detailedCalculation, composerManualSingle, composerManualDouble, composerManualUnit])
  const composerResult = composerDraft ? itemCalculation(composerDraft, services) : null
  const addComposerItem = () => {
    if (!composerDraft || !composerResult) { setError('Masukkan jumlah bilangan bulat minimal satu.'); return }
    setError('')
    setItems(current => [...current, composerDraft])
    setExpandedItemId('')
    setComposerManualSingle(''); setComposerManualDouble(''); setComposerManualUnit('')
  }

  const persistOnce = async (draft: boolean, printAfterSave = false, confirmedItems = items) => {
    const items=confirmedItems
    if (editing && !editing.draft && draft) {
      setError('Nota final tidak dapat diubah menjadi draft. Simpan perubahan sebagai nota final.')
      return false
    }
    if (draft && paidValue > 0) {
      setError('Pembayaran hanya dicatat saat menyimpan nota final. Kosongkan nilai pembayaran atau simpan nota final.')
      return false
    }
    if (calculated.some(result => !result) || !items.length) {
      setError('Periksa kembali layanan, jumlah, dan tarif manual item.')
      return false
    }
    if(items.some(item=>needsFreeConfirmation(item,services))){setError('Tarif Rp0 perlu dikonfirmasi gratis. Periksa harga item atau buka Bayar / Simpan.');return false}
    if (!Number.isInteger(overallDiscount) || overallDiscount < 0 || overallDiscount > subtotal) {
      setError('Diskon nota harus bilangan bulat dan tidak boleh melebihi subtotal.')
      return false
    }
    if (!Number.isInteger(paidValue) || paidValue < 0) {
      setError('Pembayaran harus bilangan Rupiah bulat nonnegatif.')
      return false
    }
    if (invoiceDiscountType === 'percent' && (disc < 0 || disc > 100)) {
      setError('Diskon persentase harus antara 0 dan 100.')
      return false
    }
    if(!draft && !editingFinal && ((paymentChoice==='paid' && paidValue<grand) || (paymentChoice==='partial' && (paidValue<=recordedPaid || paidValue>=grand)))){setError(paymentChoice==='paid'?'Uang diterima belum mencukupi. Pilih DP jika dibayar sebagian.':'DP harus lebih dari 0 dan kurang dari total. Pilih Lunas untuk pelunasan.');return false}
    if (editing && !editing.draft && paid(editing) > grand) {
      setError('Total perubahan lebih kecil daripada pembayaran yang sudah tercatat. Ubah transaksi memerlukan penanganan pembayaran tersendiri.')
      return false
    }

    if(editing&&!canEditTransaction(editing)){setError('Nota lunas, batal atau di Tempat Sampah tidak dapat diedit.');return false}
    const now = new Date().toISOString()
    const lineItems: LineItem[] = items.map(item => {
      const service = itemService(item,services)!
      const result = itemCalculation(item,services)!
      return {
        id: item.id,
        name: service.name,
        itemName:item.itemName?.trim()||undefined,
        quantity: result.quantity,
        price: result.unitPrice,
        paperSize: item.paperSize,
        calculation: result.snapshot,
        discountInput:{type:item.discountType,value:parseQuantityInput(item.discount)},
        discount: result.discountAmount,
      }
    })
    const transaction: Transaction = {
      id: editing?.id ?? requestId,
      ...(customerId ? { customerId } : {}),
      ...(customer.trim() ? { customer: customer.trim() } : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
      ...(deadline ? { deadline: new Date(deadline).toISOString() } : {}),
      date: editing?.date ?? now,
      items: lineItems,
      discountInput:{type:invoiceDiscountType,value:disc},
      discount: overallDiscount,
      status: (!editing||editing.draft)?operationalOrderStatus(orderStatus):orderStatus,
      payments: draft ? [] : paymentsAfterEdit(paymentSource,paidValue,grand,method,paymentId,now),
      editorContext: {version:1 as const,items:structuredClone(items),smartInput:smartData},
      ...(draft ? {draft:true}:{}),
      history: [...(editing?.history ?? []), { id: crypto.randomUUID(), date: now, type: editing ? 'diubah' : 'dibuat', description: editing ? 'Nota diperbarui dari snapshot item.' : draft ? 'Draft disimpan.' : 'Nota dibuat.', ...(editing?{before:String(total(editing)),after:String(grand)}:{after:String(grand)}) }],
    }
    if (printAfterSave) {
      const savedTransaction = await saveAndGet(transaction)
      if (savedTransaction) { invoiceSessionStore.forget(); sessionClosed.current = true; committedFinal.current = savedTransaction; setCheckout(false); setReceiptToPreview(savedTransaction); setPreview(true); setPrintAfterSave(true);return true }
      else setError('Nota gagal disimpan ke penyimpanan. Data belum dianggap berhasil tersimpan.')
    } else if (await save(transaction)) { invoiceSessionStore.forget(); sessionClosed.current = true; navigate('/transaksi');return true }
    else setError('Nota gagal disimpan ke penyimpanan. Data belum dianggap berhasil tersimpan.')
    return false
  }
  const persist = async (draft: boolean, printAfterSave = false) => {
    if (saving.current) return
    if (committedFinal.current) {
      if (printAfterSave) { setReceiptToPreview(committedFinal.current); setPreview(true); setPrintAfterSave(true) }
      else navigate('/transaksi')
      return
    }
    setCustomerAttempted(true)
    if(customerNameError(customer)){
      setRequestedDraft(draft);setCheckout(true);setCustomerPickerOpen(false)
      focusCustomerNameInput()
      return
    }
    saving.current = true
    setIsSaving(true)
    try {
      await invoiceSessionStore.flush()
      const approved=await confirmFreePrices(items,services)
      if(!approved)return
      setItems(approved)
      const didSave=await persistOnce(draft, printAfterSave, approved)
      if(!didSave)return
      if (smartData.entries.length > 0 && !smartData.entries[smartData.entries.length - 1]?.divider) {
        setSmartData(current => ({
          ...current,
          entries: [
            ...current.entries.slice(-39),
            { id: crypto.randomUUID(), from: 'app', text: draft ? 'Draft tersimpan · Nota baru' : 'Nota tersimpan · Nota baru', divider: true },
          ],
        }))
      }
    } catch { setError('Ruang kerja belum dapat disimpan. Coba lagi sebelum menutup aplikasi.') }
    finally { saving.current = false; setIsSaving(false) }
  }
  useEffect(() => {
    if (!preview || !printAfterSave) return
    const timer = window.setTimeout(() => printReceipt(), 100)
    return () => window.clearTimeout(timer)
  }, [preview, printAfterSave, receiptToPreview])


  if(editing&&!canEditTransaction(editing))return <div className="dashboard"><header className="back-action-heading"><h1>Nota tidak dapat diedit</h1><Button asChild variant="outline" className="header-back-icon"><Link to="/transaksi" aria-label="Kembali ke transaksi" title="Kembali ke transaksi"><ArrowLeft size={18}/></Link></Button></header><p>Nota lunas, dibatalkan atau di Tempat Sampah bersifat baca saja. Koreksi pembayaran hanya melalui Piutang.</p></div>

  return (
    <div className={`dashboard invoice-page ${smartMode ? 'smart-page' : ''}`}>
      <div className="page-heading">
        <div><div className="eyebrow">TRANSAKSI BARU</div><div className="invoice-title"><h1>{editing ? editing.draft ? 'Lanjutkan draft' : 'Ubah nota' : 'Buat Nota'}</h1><button data-action="information" type="button" className="icon-button invoice-info" aria-label="Informasi pembuatan nota" title="Informasi pembuatan nota" onClick={()=>void notifyDialog('Informasi pembuatan nota',restored?'Isian nota sebelumnya sudah dipulihkan. Lanjutkan pengisian, lalu simpan nota atau draft setelah selesai.':'Pilih layanan, isi jumlah, lalu lanjutkan ke pembayaran. Anda juga dapat menyimpan draft untuk dilanjutkan nanti.')}><Info size={17}/></button></div></div>
      {editing ? <Button asChild variant="outline" className="header-back-icon"><Link to="/transaksi" aria-label="Kembali ke transaksi" title="Kembali ke transaksi"><ArrowLeft size={18}/></Link></Button> : <PageBackButton/>}</div>
      {(!editing || editing.draft) && <div className="order-status-filters smart-method-tabs" role="group" aria-label="Metode input nota"><button data-action="neutral" type="button" aria-pressed={!smartMode} onClick={() => setSmartMode(false)}><ClipboardList size={14} aria-hidden="true"/><span>Input manual</span></button><button data-action="neutral" type="button" disabled={!smartEntitlement.chat} aria-pressed={smartMode} onClick={() => setSmartMode(true)}><MessageSquareText size={14} aria-hidden="true"/><span>Smart Input</span></button></div>}
      <div className="invoice-grid invoice-builder-grid">
        <section ref={smartWorkspaceRef} data-recap-open={recapOpen} className={`invoice-items invoice-input-stack ${smartMode ? 'smart-workspace' : ''}`}>
          <div className="panel invoice-composer">
            {smartMode ? <SmartInputPanel onSaveService={service=>updateCatalog([...services,service],paperSizes)} catalog={{ services, paperSizes }} workspace={{ items, customer, customerId, notes, paidAmount, method, invoiceDiscount, invoiceDiscountType }} total={grand} conversationData={smartData} onConversationChange={setSmartData} onChange={next => { setItems(next.items); setCustomer(next.customer); setCustomerSearch(next.customer); setCustomerId(next.customerId); setNotes(next.notes); setPaidAmount(next.paidAmount); setPaymentChoice(Number(next.paidAmount)>0?'partial':'unpaid');  setMethod(next.method); setInvoiceDiscount(next.invoiceDiscount); setInvoiceDiscountType(next.invoiceDiscountType); setError('') }} onCheckout={openCheckout} onDraft={() => { setCheckout(false); document.querySelector<HTMLButtonElement>('.smart-checkout-bar .invoice-entry-actions button, .invoice-checkout-launch .invoice-entry-actions button, .invoice-mobile-actions .invoice-entry-actions button')?.focus() }}/> : <>
            {!hasReadyService(services,paperSizes)&&<div className="smart-pricing-notice"><p>Atur minimal satu layanan dan tarif sebelum membuat nota.</p><Link to="/pengaturan?bagian=services">Atur layanan & harga</Link></div>}
            <label className="field invoice-search"><span>Cari layanan</span><span className="service-search-control"><Search size={17}/><input aria-label="Cari nama atau kode layanan" value={quickSearch} onChange={event=>setQuickSearch(event.target.value)} placeholder="Nama atau kode layanan"/></span></label>
            <div className="manual-service-selectors">{catalogGroups.map(group=><label className="field" key={group.id}><span>{group.id==='services'?'Layanan Fotokopi':'ATK/Jasa'}</span><AppSelect choiceDescription="Tambah layanan atau ubah harga melalui Pengaturan → Layanan &amp; harga." aria-label={group.id==='services'?'Tambah layanan fotokopi':'Tambah ATK atau jasa'} value="" onChange={event=>{const service=services.find(entry=>entry.id===event.target.value);if(service){setComposerServiceId(service.id);addServiceItem(service)}}}><option value="">{group.id==='services'?'Pilih layanan':'Pilih ATK/Jasa'}</option>{filtered.filter(service=>catalogGroupOf(service)===group.id).map(service=><option key={service.id} value={service.id}>{service.name}</option>)}</AppSelect></label>)}</div>
            {!services.some(service => service.active) && <div className="empty-state"><p>Belum ada layanan aktif.</p><Link to="/layanan">Atur daftar layanan</Link></div>}
            {composerService && <div className="composer-inputs legacy-composer">
              <div className="composer-selected-service"><div><span>Layanan dipilih</span><strong>{composerService.name}</strong></div><span>{composerService.code}</span></div>
              <div className="calc-two-fields"><ServicePaperField paper={servicePaper(composerService,paperSizes)}/>{composerService.kind !== 'unit' && <SidednessChoice label="Sisi cetak" name="quick-sidedness" value={composerSidedness} onChange={setComposerSidedness}/>}</div>
              {detailedCalculation && composerService.kind !== 'unit' ? <div className="detailed-calculator"><header className="back-action-heading"><Button variant="outline" className="header-back-icon" aria-label="Kembali ke jumlah langsung" title="Kembali ke jumlah langsung" onClick={()=>setDetailedCalculation(false)}><ArrowLeft size={18}/></Button></header><div className="calc-two-fields"><label className="field"><span>Jumlah halaman</span><NumberInput emptyAsZero aria-label="Halaman kalkulator nota" min="1" step="1" value={composerPages} onChange={event => setComposerPages(event.target.value)} /></label><label className="field"><span>Jumlah rangkap</span><NumberInput emptyAsZero aria-label="Rangkap kalkulator nota" min="1" step="1" value={composerCopies} onChange={event => setComposerCopies(event.target.value)} /></label></div><p>Jumlah lembar fisik dihitung per rangkap.</p></div> : <label className="field"><span>{composerService.kind === 'unit' ? `Jumlah (${composerService.unit})` : composerService.kind === 'print' ? 'Jumlah lembar fisik' : `Jumlah lembar (${composerService.unit})`}</span><NumberInput emptyAsZero aria-label="Jumlah layanan transaksi" min="1" step="1" value={composerQuantity} onChange={event => setComposerQuantity(event.target.value)} /></label>}
              {composerService.kind !== 'unit' && !detailedCalculation && <Button variant="outline" className="page-copy-toggle" onClick={() => setDetailedCalculation(true)}><FileText size={15}/>Hitung Halaman × Rangkap</Button>}
              <div className="composer-rate-reference">{composerResult ? <>{composerResult.tierMinimumQuantity && composerResult.tierMinimumQuantity > 1 ? `Harga grosir mulai ${composerResult.tierMinimumQuantity} lembar` : 'Tarif otomatis'} · Estimasi <strong>{rupiah(composerResult.total)}</strong></> : 'Masukkan jumlah bilangan bulat minimal satu.'}</div>
              <button data-action="edit" type="button" className="text-action" aria-expanded={priceEditorItemId === 'composer'} onClick={() => setPriceEditorItemId(current => current === 'composer' ? '' : 'composer')}>Ubah Harga {priceEditorItemId === 'composer' ? <ChevronUp size={15}/> : <ChevronDown size={15}/>}</button>
              {priceEditorItemId === 'composer' && (composerService.kind === 'unit' ? <div className="price-override-box"><label className="field"><span>Harga manual (Rp)</span><NumberInput aria-label="Tarif manual cepat satuan" min="0" step="1" value={composerManualUnit} onChange={event => setComposerManualUnit(event.target.value)}/><small>Otomatis: {rupiah(composerResult?.automaticUnitPrice ?? composerService.price)}</small></label><Button variant="outline" onClick={() => setComposerManualUnit('')}>Reset ke otomatis</Button></div> : <div className="calc-two-fields price-override-box"><label className="field"><span>Tarif manual satu sisi (Rp)</span><NumberInput aria-label="Tarif manual satu sisi cepat" min="0" step="1" value={composerManualSingle} onChange={event => setComposerManualSingle(event.target.value)}/><small>Otomatis: {rupiah(composerResult?.automaticUnitPrice ?? composerService.price)}</small></label><label className="field"><span>Tarif manual dua sisi (Rp)</span><NumberInput aria-label="Tarif manual dua sisi cepat" min="0" step="1" value={composerManualDouble} onChange={event => setComposerManualDouble(event.target.value)}/><small>Otomatis: {rupiah(composerResult?.automaticDuplexUnitPrice ?? composerService.duplexPrice ?? composerService.price)}</small></label><Button variant="outline" onClick={() => { setComposerManualSingle(''); setComposerManualDouble('') }}>Reset ke otomatis</Button></div>)}
              <Button onClick={addComposerItem} disabled={!composerResult}><Plus size={16}/>Tambah ke nota</Button>
            </div>}
            </>}
          </div>
          <div className="panel invoice-items-list" id="smart-recap" role={smartMode ? 'region' : undefined} aria-label={smartMode ? 'Rekap item nota' : undefined}><div className="panel-heading"><div><h2>Item nota</h2><p>{items.length ? `${items.length} item` : 'Pilih layanan untuk menambahkan item.'}</p></div><Button type="button" variant="default" className="custom-item-trigger" onClick={()=>setCustomItemKey(crypto.randomUUID())}><Plus size={15}/>Custom / ATK</Button>{smartMode && <button data-action="neutral" type="button" className="icon-button smart-recap-close" aria-label="Tutup rekap" onClick={() => setRecapOpen(false)}><X size={18}/></button>}</div>
            {items.map((item, index) => {
              const service = itemService(item,services)
              const result = calculated[index]
              const automatic = automaticCalculations[index]
              const expanded = smartMode ? expandedItemId === item.id : !collapsedManualItems.has(item.id)
              if (!service) return null
              return <article data-draft-item-id={item.id} className={`invoice-item invoice-item-compact ${expanded ? 'expanded' : ''}`} key={item.id}>
                {smartMode?<div className="invoice-item-summary"><div className="invoice-item-copy"><strong>{service.name}</strong>{item.itemName&&<span>{item.itemName}</span>}<span>{result?.quantity ?? 0} {service.unit} · {item.paperSize&&<>{item.paperSize} · </>}{result?.tierMinimumQuantity && result.tierMinimumQuantity > 1 ? `Grosir mulai ${result.tierMinimumQuantity}` : service.itemType?'Harga satuan':'Tarif otomatis'}</span></div><strong className="invoice-item-price">{result?rupiah(result.total):'\u2014'}</strong><div className="invoice-item-actions"><button data-action="neutral" type="button" aria-label={`Ubah item ${index + 1}`} onClick={() => setExpandedItemId(expanded ? '' : item.id)}>{expanded ? <ChevronUp size={17}/> : <ChevronDown size={17}/>}</button><button data-action="neutral" type="button" aria-label={`Hapus item ${index + 1}`} onClick={() => setItems(current => current.filter(entry => entry.id !== item.id))}><X size={17}/></button></div></div>:<div className="manual-item-heading"><label className="field manual-item-name"><span>#{index+1} Nama item</span><input aria-label={`Nama item ${index+1}`} maxLength={160} value={item.customService?.itemType?item.customService.name:item.itemName??''} placeholder="Masukkan nama item" onChange={event=>patch(item.id,item.customService?.itemType?{customService:{...item.customService,name:event.target.value}}:{itemName:event.target.value})}/></label><div className="invoice-item-actions"><button data-action="neutral" type="button" aria-label={`Ubah item ${index+1}`} aria-expanded={expanded} onClick={()=>setCollapsedManualItems(current=>{const next=new Set(current);if(next.has(item.id))next.delete(item.id);else next.add(item.id);return next})}>{expanded?<ChevronUp size={17}/>:<ChevronDown size={17}/>}</button><button data-action="neutral" type="button" aria-label={`Hapus item ${index+1}`} onClick={()=>setItems(current=>current.filter(entry=>entry.id!==item.id))}><X size={17}/></button></div></div>}
                {!smartMode&&<ManualInvoiceSummary service={service} paper={item.paperSize} result={result}/>}
                {!result&&<p role="status" className="item-total">Isi jumlah untuk menghitung. Periksa juga tarif item.</p>}
                {expanded && <div className="invoice-item-editor">{smartMode?<><label className="field"><span>{item.customService?.itemType?'Nama barang / jasa':<>Nama item <small>(opsional)</small></>}</span><input aria-label={`Nama item ${index+1}`} maxLength={160} value={item.customService?.itemType?item.customService.name:item.itemName??''} onChange={event=>patch(item.id,item.customService?.itemType?{customService:{...item.customService,name:event.target.value}}:{itemName:event.target.value})} placeholder="Contoh: KTP atau Surat pengantar"/></label><div className="grid grid-cols-1 sm:grid-cols-2 gap-3"><InvoiceItemService service={service} services={services} index={index+1} custom={!!item.customService&&!services.some(entry=>entry.id===item.serviceId)} onChange={serviceId=>{const replacement=services.find(entry=>entry.id===serviceId);patch(item.id,item.customService?.itemType&&replacement?replaceCustomItemService(item,replacement,paperSizes):{serviceId,customService:undefined,freePriceConfirmation:undefined})}}/>{service.itemType?null:item.customService?<label className="field"><span>Ukuran kertas</span><AppSelect value={item.paperSize} onChange={event => patch(item.id, { paperSize: event.target.value })}>{paperSizes.filter(paper => paper.active).map(paper => <option key={paper.id} value={paper.name}>{paperLabel(paper.name)}</option>)}</AppSelect></label>:<ServicePaperField paper={item.paperSize}/>}</div>
                  {service.kind === 'unit' ? <label className="field"><span>Jumlah ({service.unit})</span><NumberInput emptyAsZero min="1" step="1" value={item.quantity} onChange={event => patch(item.id, { quantity: event.target.value })}/></label> : (() => {
                    const fromPages = item.mode === 'pages' && Number(item.pages)>0
                    const amountValue = fromPages ? item.copies : (item.sidedness === 'duplex' ? item.doubleQuantity : item.quantity)
                    return <div className="grid gap-3">
                      <div className="grid grid-cols-2 gap-3">
                        <label className="field"><span>{fromPages ? 'Jumlah rangkap' : 'Jumlah lembar'}</span><NumberInput emptyAsZero min="1" step="1" value={amountValue} onChange={event => {
                          const val = event.target.value
                          if (fromPages) patch(item.id, { copies: val })
                          else patch(item.id, item.sidedness === 'duplex' ? { doubleQuantity: val, quantity: '0' } : { quantity: val, doubleQuantity: '0' })
                        }}/></label>
                        <label className="field"><span className="whitespace-nowrap">Halaman / dokumen</span><NumberInput emptyAsZero aria-label={`Halaman item ${index + 1}`} min="1" step="1" placeholder="Opsional" value={item.pages} onChange={event => {
                          patch(item.id, changeItemPages(item,event.target.value))
                        }}/></label>
                      </div>
                      <SidednessChoice label="Sisi cetak" name={`item-sidedness-${item.id}`} value={item.sidedness} onChange={sidedness => {
                        if (fromPages) patch(item.id, { sidedness })
                        else patch(item.id, sidedness === 'duplex' ? { sidedness, doubleQuantity: amountValue || '1', quantity: '0' } : { sidedness, quantity: amountValue || '1', doubleQuantity: '0' })
                      }}/>
                      <p className="text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-2" role="status">
                        {fromPages
                          ? <>Menghitung <strong>{item.pages} halaman {'\u00d7'} {item.copies || '?'} rangkap</strong>.</>
                          : <>Menghitung <strong>{amountValue || '?'} lembar</strong> {item.sidedness === 'duplex' ? 'bolak-balik' : 'satu sisi'}.</>}
                      </p>
                    </div>
                  })()}
</>:<ManualInvoiceFields item={item} service={service} services={services} paperSizes={paperSizes} index={index+1} onPatch={data=>patch(item.id,data)}/>}
                  <button data-action="edit" type="button" className="text-action" aria-expanded={priceEditorItemId === item.id} onClick={() => setPriceEditorItemId(current => current === item.id ? '' : item.id)}>Ubah Harga {priceEditorItemId === item.id ? <ChevronUp size={15}/> : <ChevronDown size={15}/>}</button>
                  {priceEditorItemId === item.id && (service.kind === 'unit' ? <div className="price-override-box"><label className="field"><span>Harga manual (Rp)</span><NumberInput aria-label={`Tarif manual item ${index + 1}`} min="0" step="1" value={item.manualUnit} onChange={event => patch(item.id, { manualUnit: event.target.value })}/><small>Otomatis: {rupiah(automatic?.automaticUnitPrice ?? service.price)}</small></label><Button variant="outline" onClick={() => patch(item.id, { manualUnit: '' })}>Reset ke otomatis</Button></div> : <div className="calc-two-fields price-override-box"><label className="field"><span>Tarif manual satu sisi (Rp)</span><NumberInput aria-label={`Tarif manual satu sisi item ${index + 1}`} min="0" step="1" value={item.manualSingle} onChange={event => patch(item.id, { manualSingle: event.target.value })}/><small>Otomatis: {rupiah(automatic?.automaticUnitPrice ?? service.price)}</small></label><label className="field"><span>Tarif manual dua sisi (Rp)</span><NumberInput aria-label={`Tarif manual dua sisi item ${index + 1}`} min="0" step="1" value={item.manualDouble} onChange={event => patch(item.id, { manualDouble: event.target.value })}/><small>Otomatis: {rupiah(automatic?.automaticDuplexUnitPrice ?? service.duplexPrice ?? service.price)}</small></label><Button variant="outline" onClick={() => patch(item.id, { manualSingle: '', manualDouble: '' })}>Reset ke otomatis</Button></div>)}
                  <details className="item-discount"><summary>Diskon item</summary><div className="calc-two-fields"><label className="field"><span>Jenis diskon</span><AppSelect value={item.discountType} onChange={event => patch(item.id, { discountType: event.target.value as Discount['type'] })}><option value="amount">Nominal Rupiah</option><option value="percent">Persentase</option></AppSelect></label><label className="field"><span>Nilai</span><NumberInput emptyAsZero min="0" step="1" value={item.discount} onChange={event => patch(item.id, { discount: event.target.value })}/></label></div></details>{result&&<p className="item-total">{service.itemType?<>Rincian: {result.quantity} {service.unit} × {rupiah(result.unitPrice)}</>:<>Rincian: {result?.singleSidedSheets ?? 0} satu sisi × {rupiah(result?.unitPrice ?? 0)}{service.kind !== 'unit' && ` · ${result?.doubleSidedSheets ?? 0} dua sisi × ${rupiah(result?.duplexUnitPrice ?? 0)}`}</>}</p>}</div>}
              </article>
            })}
            {!items.length && <div className="invoice-empty-items"><FileText size={22}/><p>Item nota akan tampil di sini.</p></div>}
          </div>
          {smartMode && <div className="smart-checkout-bar invoice-mobile-actions">
            {error && !checkout && <p role="alert" className="calc-error invoice-entry-error">{error}</p>}
            <div className="smart-total"><span>Total nota</span><strong>{incompleteItems?'\u2014':rupiah(grand)}</strong><button data-action="neutral" type="button" className="smart-recap-toggle" aria-expanded={recapOpen} aria-controls="smart-recap" onClick={() => setRecapOpen(current => !current)}>Rekap item ({items.length})<ChevronUp size={15}/></button></div>
            <div className="invoice-entry-actions">{(!editing || editing.draft) && <Button variant="outline" disabled={!items.length || incompleteItems || isSaving} onClick={() => void persist(true)}><FileText size={16}/>Simpan Draft</Button>}<Button disabled={!items.length || incompleteItems || isSaving} onClick={openCheckout}>{editingFinal?'Tinjau perubahan':'Bayar / Simpan'}</Button></div>
          </div>}
        </section>
        {!smartMode && <div className="invoice-checkout-launch">{error && !checkout && <p role="alert" className="calc-error invoice-entry-error">{error}</p>}<span>Total tagihan</span><strong>{incompleteItems?'\u2014':rupiah(grand)}</strong><div className="invoice-entry-actions">{(!editing || editing.draft) && <Button variant="outline" disabled={!items.length || incompleteItems} onClick={() => void persist(true)}><FileText size={16}/>Simpan Draft</Button>}<Button disabled={!items.length || incompleteItems || isSaving} onClick={openCheckout}>{editingFinal?'Tinjau perubahan':'Bayar / Simpan'}</Button></div></div>}{checkout && <ModalBackdrop className="preview-overlay checkout-overlay" onDismiss={()=>{if(!saving.current)setCheckout(false)}}><aside role="dialog" tabIndex={-1} aria-modal="true" aria-label="Pembayaran" className="panel invoice-summary"><header className="checkout-header"><button data-action="neutral" type="button" className="checkout-back header-back-icon" aria-label="Kembali ke item" title="Kembali ke item" onClick={() => setCheckout(false)}><ChevronLeft size={18}/></button></header><div className="checkout-body">
          <div className="payment-summary-heading"><div><span>RINGKASAN PEMBAYARAN</span><h2>Total tagihan</h2></div><UserRound size={20}/></div>
          <section className="checkout-customer-card"><div className="customer-picker"><label className="field"><span>Nama pelanggan <small>(wajib)</small></span><span className="checkout-customer-search"><UserRound size={17} aria-hidden="true"/><input required aria-invalid={!!customerError} aria-describedby={customerError?'customer-name-error':undefined} aria-label="Nama pelanggan" value={customerSearch} onFocus={() => setCustomerPickerOpen(true)} onChange={event => { const value = event.target.value; setCustomerSearch(value); setCustomer(value); setCustomerId(''); setCustomerPickerOpen(true) }} placeholder="Ketik atau pilih nama pelanggan" onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); setCustomerPickerOpen(false) } if (event.key === 'Escape') setCustomerPickerOpen(false) }} /></span></label>{customerError&&<FieldFeedback id="customer-name-error">{customerError}</FieldFeedback>}{customerPickerOpen && <div className="customer-suggestions">{customerSearch.trim() && <button data-action="neutral" type="button" className="customer-general" onClick={() => { setCustomer(customerSearch.trim()); setCustomerId(''); setCustomerPickerOpen(false) }}>Gunakan "{customerSearch.trim()}" untuk nota ini saja</button>}{filteredCustomers.slice(0, 5).map(entry => <button data-action="neutral" key={entry.id} type="button" onClick={() => { setCustomer(entry.name); setCustomerSearch(entry.name); setCustomerId(entry.id); setCustomerPickerOpen(false) }}><span><strong>{entry.name}</strong><small>{entry.kind}{entry.phone ? ` · ${entry.phone}` : ''}</small></span>{customerId === entry.id && <Check size={16}/>}</button>)}</div>}<Button variant="outline" className="checkout-save-customer" aria-haspopup="dialog" onClick={() => openCustomerForm()}><span className="checkout-customer-switch" data-saved={!!selectedCustomer} aria-hidden="true"><span/></span>Simpan sebagai pelanggan</Button></div>
          {selectedCustomer && <details className="customer-actions"><summary>Pilihan pelanggan</summary><div className="inline-actions"><Button variant="outline" onClick={() => openCustomerForm(selectedCustomer)}>Ubah</Button><Button variant="outline" onClick={() => void deactivateSelectedCustomer()}>Nonaktifkan</Button></div></details>}
          </section><section className="invoice-optional"><div className="checkout-optional-heading"><span>Diskon, catatan, tenggat</span><small>Opsional</small></div><div className="checkout-optional-chips" role="group" aria-label="Informasi tambahan nota">{([{id:'discount',label:'Diskon',Icon:Percent},{id:'notes',label:'Catatan',Icon:MessageSquareText},{id:'deadline',label:'Tenggat',Icon:CalendarDays}] as const).map(({id,label,Icon})=><button data-action="neutral" key={id} type="button" aria-expanded={optionalOpen===id} aria-controls={'checkout-'+id+'-fields'} onClick={()=>setOptionalOpen(current=>current===id?null:id)}><Icon size={13}/>{label}</button>)}</div>{optionalOpen==='discount'&&<div id="checkout-discount-fields" className="invoice-optional-fields"><div className="calc-two-fields"><label className="field"><span>Diskon nota</span><AppSelect value={invoiceDiscountType} onChange={event => setInvoiceDiscountType(event.target.value as Discount['type'])}><option value="amount">Nominal Rupiah</option><option value="percent">Persentase</option></AppSelect></label><label className="field"><span>Nilai diskon</span><NumberInput emptyAsZero aria-label="Nilai diskon nota" min="0" step="1" value={invoiceDiscount} onChange={event => setInvoiceDiscount(event.target.value)} /></label></div></div>}{optionalOpen==='notes'&&<div id="checkout-notes-fields" className="invoice-optional-fields"><label className="field"><span>Catatan pesanan</span><textarea aria-label="Catatan pesanan" value={notes} onChange={event => setNotes(event.target.value)} placeholder="Catatan untuk pesanan ini" /></label></div>}{optionalOpen==='deadline'&&<div id="checkout-deadline-fields" className="invoice-optional-fields"><label className="field"><span>Tenggat waktu</span><input type="datetime-local" value={deadline} onChange={event => setDeadline(event.target.value)} /></label></div>}</section>
          {editingFinal&&<p className="payment-edit-note">Sudah dibayar {rupiah(recordedPaid)}. Kekurangan {rupiah(Math.max(0,grand-recordedPaid))}. Pembayaran sebelumnya tetap tersimpan. Gunakan tombol Bayar / Lunasi pada nota atau Transaksi / Piutang untuk pembayaran tambahan.</p>}{!editingFinal&&<>
            <fieldset className="payment-choice"><legend>{editingFinal?'Pembayaran tambahan':'Pembayaran'}</legend>{([{value:'paid',label:editingFinal?'Lunasi':'Lunas'},{value:'partial',label:editingFinal?'Sebagian':'DP / Sebagian'},{value:'unpaid',label:editingFinal?'Nanti':'Belum Bayar'}] as const).map(option=><label key={option.value}><input type="radio" name="payment-choice" checked={paymentChoice===option.value} onChange={()=>{setPaymentChoice(option.value);setPaidAmount(String(option.value==='paid'?grand:recordedPaid))}}/>{option.label}</label>)}</fieldset>
            {paymentChoice !== 'unpaid' && <div className="grid gap-2.5">
              <label className="field"><span>Metode pembayaran</span><AppSelect value={method} onChange={event=>setMethod(event.target.value as Payment['method'])}><option value="Tunai">Tunai</option><option value="Transfer">Transfer</option></AppSelect></label>
              <label className="field"><span>{editingFinal?'Pembayaran tambahan (Rp)':paymentChoice === 'partial' ? 'Jumlah DP (Rp)' : 'Uang diterima (Rp)'}</span>
                <div className="flex items-center gap-2">
                  <input type="text" inputMode="numeric" className="min-w-0 flex-1" aria-label="Pembayaran diterima" value={(editingFinal?Math.max(0,paidValue-recordedPaid):paidValue).toLocaleString('id-ID')} placeholder="0" onChange={event=>{const digits=event.target.value.replace(/\D/g,'');const nextTotal=recordedPaid+(digits?Number(digits):0);setPaidAmount(String(nextTotal));if(nextTotal>recordedPaid&&nextTotal<grand&&paymentChoice==='paid')setPaymentChoice('partial');else if(nextTotal>=grand&&paymentChoice==='partial')setPaymentChoice('paid')}}/>
                  {method === 'Tunai' && <Button variant="outline" className="exact-payment-button shrink-0 !border-success-border !bg-success-subtle !text-success-foreground hover:!bg-success-hover" onClick={()=>{setPaidAmount(String(grand));setPaymentChoice('paid')}}><Banknote size={15} aria-hidden="true"/>Uang Pas</Button>}
                </div>
              </label>
            </div>}
          </>}
          {(!editing || editing.draft) && <div className="invoice-order-options"><label><input type="checkbox" checked={['Menunggu','Dalam proses'].includes(orderStatus)} onChange={e=>setOrderStatus(deferredOrderStatus(e.target.checked))}/><Clock3 size={16} aria-hidden="true"/>Pesanan tertunda / dikerjakan nanti</label>{['Menunggu','Dalam proses'].includes(orderStatus)?<small>Dipantau di Pesanan. Status pembayaran tetap terpisah.</small>:<label><input type="checkbox" checked={orderStatus==='Sudah diambil'} onChange={e=>setOrderStatus(e.target.checked?'Sudah diambil':'Selesai')}/><PackageCheck size={16} aria-hidden="true"/>Pekerjaan sudah diserahkan ke pembeli</label>}</div>}
          <section className="checkout-receipt-card">
          <div className="invoice-totals"><p>Subtotal <strong>{rupiah(subtotal)}</strong></p>{overallDiscount>0&&<p>{invoiceDiscountType==='percent'?`Diskon (${invoiceDiscount}%)`:'Diskon'} <strong>− {rupiah(overallDiscount)}</strong></p>}{paidValue>0&&<p>Diterima <strong>{rupiah(Math.min(paidValue,grand))}</strong></p>}<p className={change>0?'change-row':''}>{change>0?'Kembalian':'Sisa tagihan'} <strong>{rupiah(change>0?change:remaining)}</strong></p><div className="invoice-grand-total"><span>Total tagihan</span><strong>{incompleteItems?'\u2014':rupiah(grand)}</strong></div></div>
          {error&&<p role="alert" className="calc-error">{error}</p>}
          <div className="invoice-actions checkout-actions">{requestedDraft&&(!editing||editing.draft)&&<Button variant="outline" onClick={()=>void persist(true)}><FileText size={16}/>Simpan Draft</Button>}{(!editing||editing.draft)&&<Button className="checkout-print-primary" onClick={()=>void persist(false,true)}><Printer size={16}/>Simpan &amp; Cetak Nota</Button>}<Button variant="outline" className="checkout-preview-action" onClick={()=>{setCustomerAttempted(true);if(customerNameError(customer)){requestAnimationFrame(()=>document.querySelector<HTMLInputElement>('input[aria-label="Nama pelanggan"]')?.focus());return}setPrintAfterSave(false);setReceiptToPreview(null);setPreview(true)}}><FileText size={16}/>Preview Nota</Button><Button variant="outline" intent="save" emphasis={editingFinal?'primary':'secondary'} className="checkout-save-action" onClick={()=>void persist(false)}><Check size={16}/>{editingFinal?'Simpan perubahan':'Simpan tanpa Cetak'}</Button></div></section></div>
        </aside></ModalBackdrop>}
      </div>
      {!smartMode && <div className="invoice-mobile-actions">{error && !checkout && <p role="alert" className="calc-error invoice-entry-error">{error}</p>}<div className="invoice-entry-total"><small>Total tagihan</small><strong>{incompleteItems?'\u2014':rupiah(grand)}</strong></div><div className="invoice-entry-actions">{(!editing || editing.draft) && <Button variant="outline" disabled={!items.length || incompleteItems} onClick={() => void persist(true)}><FileText size={16}/>Simpan Draft</Button>}<Button disabled={!items.length || incompleteItems || isSaving} onClick={openCheckout}>{editingFinal?'Tinjau perubahan':'Bayar / Simpan'}</Button></div></div>}
      {customerForm && <ModalBackdrop className="preview-overlay" onDismiss={()=>setCustomerForm(false)}><section className="preview-paper" role="dialog" aria-modal="true" aria-label={customerEditId?'Ubah pelanggan':'Tambah pelanggan'}><h2>{customerEditId ? 'Ubah pelanggan' : 'Tambah pelanggan'}</h2><label className="field"><span>Nama</span><input autoFocus value={customerDraftName} onChange={event => setCustomerDraftName(event.target.value)}/></label><label className="field"><span>Jenis</span><AppSelect value={customerDraftKind} onChange={event => setCustomerDraftKind(event.target.value as Customer['kind'])}>{['Pelanggan','Sekolah','Kantor','Instansi'].map(kind => <option key={kind}>{kind}</option>)}</AppSelect></label><label className="field"><span>Nomor WhatsApp (opsional)</span><input value={customerDraftPhone} onChange={event => setCustomerDraftPhone(event.target.value)}/></label><div className="invoice-actions"><Button variant="outline" onClick={() => setCustomerForm(false)}>Batal</Button><Button onClick={() => void saveCustomerRecord()}>Simpan pelanggan</Button></div></section></ModalBackdrop>}
      {preview && <ModalBackdrop className="preview-overlay" onDismiss={()=>{setPreview(false);setPrintAfterSave(false);setReceiptToPreview(null)}}><section role="dialog" aria-label="Preview nota" className="receipt-preview-modal"><div className="receipt-preview-body"><ReceiptView document={previewReceipt}/></div><div className="invoice-actions"><Button variant="outline" onClick={() => printReceipt()}>Cetak nota</Button><Button onClick={() => void saveReceiptPdf(previewReceipt, native).then(setPdfMessage).catch(failure => setPdfMessage(failure instanceof Error ? failure.message : String(failure)))}>Simpan PDF</Button>{isAndroidNative(native) && <Button variant="outline" onClick={() => void shareReceiptPdf(previewReceipt, native).then(setPdfMessage).catch(failure => setPdfMessage(failure instanceof Error ? failure.message : String(failure)))}>Bagikan PDF</Button>}<Button variant="outline" onClick={() => { setPreview(false); setPrintAfterSave(false); setReceiptToPreview(null) }}>Tutup</Button></div><small className="receipt-share-help">PDF dapat dilampirkan manual lewat WhatsApp. NotaCopy tidak mengirim pesan otomatis.</small>{pdfMessage && <p role="status">{pdfMessage}</p>}</section></ModalBackdrop>}
      {customItemKey&&<CustomItemDialog key={customItemKey} onClose={()=>setCustomItemKey(null)} onAdd={addCustomItem}/>}
    </div>
  )
}

