import {PageBackButton} from '../../components/ui/page-back-button'
import {invoiceNumberExample,invoiceResetOptions,type InvoiceResetMethod} from '../../domain/invoiceNumbering'
import { usePaperLabel } from '../../components/ui/use-paper-label'
import { standardPaperSizes } from '../../domain/paperSizes'
import { AppSelect } from '../../components/ui/app-select'
import { FieldFeedback } from '../../components/ui/field-feedback'
import { NumberInput } from '../../components/ui/number-input'
import { printReceipt } from '../../platform/receiptPrint'
import { useEffect, useMemo, useRef, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { open } from '@tauri-apps/plugin-dialog'
import { Building2, MonitorCog, Printer, Camera, Check, Upload, Trash2, MessageCircle } from 'lucide-react'
import { Button } from '../../components/ui/button'
import type { AppSettings, ReceiptTemplateSettings, Transaction } from '../../domain/models'
import { createReceiptDocument } from '../../domain/receiptDocument'
import { useDemo } from '../../state/demo-context'
import { ReceiptView } from '../receipt/ReceiptView'
import {listWindowsPrinters, type WindowsPrinter} from '../../platform/windowsPrinter'
import { logoDataUrl } from '../../platform/logoDataUrl'

type DirtyHandler = (dirty: boolean) => void
const businessCategories = ['Fotokopi & Print','Percetakan','Alat Tulis & ATK','Fotokopi & ATK','Jasa lainnya','Lainnya']
const marginSides = ['top', 'right', 'bottom', 'left'] as const
const validMargin = (value: string) => value.trim() !== '' && Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) <= 100

export function ProfileSettingsPage({ onDirtyChange, embedded = false }: { onDirtyChange?: DirtyHandler; embedded?: boolean } = {}) {
  const { settings, updateSettings, native } = useDemo()
  const [draft, setDraft] = useState<AppSettings>(() => structuredClone(settings))
  const initialCategory=settings.businessProfile.category??'Fotokopi & Print'
  const [categoryChoice,setCategoryChoice]=useState(businessCategories.includes(initialCategory)?initialCategory:'Lainnya')
  const [customCategory,setCustomCategory]=useState(businessCategories.includes(initialCategory)?'':initialCategory)
  const [categoryError,setCategoryError]=useState('')
  const [message, setMessage] = useState('')
  const [saveSucceeded, setSaveSucceeded] = useState(false)
  const [error,setError]=useState('')
  const [logoBusy,setLogoBusy]=useState(false)
  const logoInput=useRef<HTMLInputElement>(null)
  const change = (patch: Partial<AppSettings['businessProfile']>) => {
    setDraft(current => ({ ...current, businessProfile: { ...current.businessProfile, ...patch } }))
    onDirtyChange?.(true)
    setMessage('')
  }
  const save = async () => {
    const category=categoryChoice==='Lainnya'?customCategory.trim():categoryChoice
    if(!category){setCategoryError('Isi kategori usaha Anda.');setMessage('');return}
    setCategoryError('')
    const saved = await updateSettings({...settings,businessProfile:{...draft.businessProfile,category}})
    setSaveSucceeded(saved)
    setMessage(saved ? 'Profil usaha tersimpan.' : 'Profil usaha gagal disimpan.')
    if (saved) {setDraft(current=>({...current,businessProfile:{...current.businessProfile,category}}));if(categoryChoice==='Lainnya')setCustomCategory(category);onDirtyChange?.(false)}
  }
  const chooseLogo = async () => {
    setError('');setLogoBusy(true)
    try {
      const selected = await open({ multiple: false, directory: false, filters: [{ name: 'Gambar', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }] })
      if (!selected || Array.isArray(selected)) return
      const bytes = await invoke<number[]>('read_logo_file', { path: selected })
      change({logoDataUrl:logoDataUrl(bytes)})
    } catch (failure) { setError(failure instanceof Error ? failure.message : String(failure)) }
    finally{setLogoBusy(false)}
  }
  const uploadLogo = (file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) { setError('Pilih file gambar berukuran maksimal 2 MB.'); return }
    setLogoBusy(true);setError('')
    const reader = new FileReader()
    reader.onload = () => { change({logoDataUrl:String(reader.result)});setLogoBusy(false) }
    reader.onerror = () => {setError('Logo tidak dapat dibaca.');setLogoBusy(false)}
    reader.readAsDataURL(file)
  }
  const pickLogo=()=>{if(native)void chooseLogo();else logoInput.current?.click()}
  return <div className={`settings-form-stack business-profile-page${embedded ? '' : ' page-content'}`}>{!embedded && <div className="page-heading"><div><div className="eyebrow">USAHA</div><h1>Profil usaha</h1><p>Foto, logo dan identitas usaha.</p></div><PageBackButton fallback="/pengaturan"/></div>}
    <div className="business-profile-grid">
    <section className="settings-form-section business-profile-photo" aria-label="Foto dan logo usaha">
      <button data-action="edit" type="button" className="business-profile-photo-picker" onClick={pickLogo} disabled={logoBusy} aria-label="Ubah foto atau logo usaha">
        {draft.businessProfile.logoDataUrl?<img src={draft.businessProfile.logoDataUrl} alt="Pratinjau logo usaha"/>:<Camera size={25}/>}
      </button>
      <div className="business-profile-photo-copy"><h3>Foto / Logo Usaha</h3><p>Unggah logo usaha Anda (maks. 2 MB).</p><div className="business-profile-photo-actions"><button data-action="neutral" type="button" disabled={logoBusy} onClick={pickLogo}><Upload size={13}/>{logoBusy?'Memuat logo…':native?'Pilih logo dari file':draft.businessProfile.logoDataUrl?'Ganti logo':'Unggah logo'}</button>{draft.businessProfile.logoDataUrl&&<button data-action="destructive" type="button" disabled={logoBusy} onClick={()=>{change({logoDataUrl:undefined});setError('')}}><Trash2 size={13}/>Hapus logo</button>}</div></div>
      {!native&&<input ref={logoInput} className="sr-only" type="file" accept="image/*" aria-label="Logo usaha (maksimal 2 MB)" disabled={logoBusy} onChange={event=>{uploadLogo(event.target.files?.[0]);event.target.value=''}}/>}
    </section>
      <section className="settings-form-section business-profile-identity">
        <div className="settings-section-title"><Building2 size={18}/><div><h3>Identitas usaha</h3><p>Informasi ini dipakai pada NotaCopy dan nota pelanggan.</p></div></div>
        <div className="settings-form-grid">
          <label className="field"><span>Nama usaha</span><input value={draft.businessProfile.name} onChange={event => change({ name: event.target.value })} placeholder="Contoh: Fotokopi Jaya"/></label>
          <label className="field"><span>Nomor WhatsApp</span><span className="business-profile-whatsapp"><input value={draft.businessProfile.whatsapp} onChange={event => change({ whatsapp: event.target.value })} placeholder="08xxxxxxxxxx"/><MessageCircle size={17} aria-hidden="true"/></span></label>
          <label className="field settings-field-wide"><span>Alamat</span><textarea aria-label="Alamat" rows={2} value={draft.businessProfile.address} onChange={event => change({ address: event.target.value })} placeholder="Alamat usaha"/></label>
          <label className="field settings-field-wide"><span>Kategori usaha</span><AppSelect value={categoryChoice} onChange={event=>{setCategoryChoice(event.target.value);setCategoryError('');change({category:event.target.value==='Lainnya'?customCategory:event.target.value})}}>{businessCategories.map(category=><option key={category}>{category}</option>)}</AppSelect></label>
          {categoryChoice==='Lainnya'&&<label className="field settings-field-wide"><span>Kategori usaha lainnya</span><input aria-label="Kategori usaha lainnya" value={customCategory} aria-invalid={!!categoryError} aria-describedby={categoryError?'business-category-error':undefined} onChange={event=>{setCustomCategory(event.target.value);setCategoryError('');change({category:event.target.value})}} placeholder="Tulis kategori usaha Anda"/>{categoryError&&<FieldFeedback id="business-category-error">{categoryError}</FieldFeedback>}</label>}
        </div>
      </section>

    </div>
    {error&&<FieldFeedback>{error}</FieldFeedback>}
    <div className="settings-form-actions business-profile-save"><Button disabled={logoBusy} onClick={() => void save()}><Check size={15}/>Simpan perubahan</Button>{message && <FieldFeedback tone={saveSucceeded?'success':'error'}>{message}</FieldFeedback>}{!native&&<p className="settings-mode-note">Mode demo: perubahan disimpan pada data demo.</p>}</div>
  </div>
}

export function PreferenceSettingsPage({ category, onDirtyChange }: { category: 'printer' | 'appearance'; onDirtyChange?: DirtyHandler }) {
  const { settings, updateSettings, native } = useDemo()
  const [value, setValue] = useState<string>(category === 'printer' ? settings.preferences.printerPreference==='Printer native belum tersedia'?'Dialog cetak Windows':settings.preferences.printerPreference : settings.preferences.appearance)
  const [message, setMessage] = useState('')
  const [saveSucceeded, setSaveSucceeded] = useState(false)
  const isPrinter = category === 'printer'
  const windows = native && !/Android/i.test(navigator.userAgent)
  const [printers,setPrinters]=useState<WindowsPrinter[]>([])
  const [printerName,setPrinterName]=useState(settings.preferences.printerName??'')
  const [printerError,setPrinterError]=useState('')
  const [printerBusy,setPrinterBusy]=useState(false)
  const reloadPrinters=async()=>{setPrinterBusy(true);setPrinterError('');try{setPrinters(await listWindowsPrinters())}catch(reason){setPrinterError(String(reason))}finally{setPrinterBusy(false)}}
  useEffect(()=>{if(isPrinter&&windows)void Promise.resolve().then(reloadPrinters)},[isPrinter,windows])
  const save = async () => {
    const preferences = isPrinter
      ? { ...settings.preferences, printerName, printerPreference: value as AppSettings['preferences']['printerPreference'] }
      : { ...settings.preferences, appearance: value as AppSettings['preferences']['appearance'] }
    const saved = await updateSettings({ ...settings, preferences })
    setSaveSucceeded(saved)
    setMessage(saved ? 'Preferensi tersimpan.' : 'Preferensi gagal disimpan.')
    if (saved) onDirtyChange?.(false)
  }
  return <div className={`settings-form-stack ${isPrinter?'settings-printer-page':'settings-theme-page'}`}>
    <section className="settings-form-section">
      <div className="settings-section-title">{isPrinter ? <Printer size={18}/> : <MonitorCog size={18}/>}<div><h3>{isPrinter ? 'Pilihan cetak' : 'Tampilan aplikasi'}</h3><p>{isPrinter ? 'Atur perangkat untuk mencetak nota.' : 'Pilih tampilan yang nyaman digunakan.'}</p></div></div>
      <label className="field settings-preference-field"><span>{isPrinter ? 'Metode cetak' : 'Tema'}</span><AppSelect value={value} onChange={event => { setValue(event.target.value); onDirtyChange?.(true); setMessage('') }}>{isPrinter ? <><option>Dialog cetak Windows</option><option>Dialog cetak browser</option>{windows&&<option>Printer Windows</option>}</> : <><option>Terang</option><option>Gelap</option></>}</AppSelect></label>
      {isPrinter&&windows&&<><label className="field"><span>Printer terpasang di Windows</span><AppSelect disabled={printerBusy} value={printerName} onChange={event=>{setPrinterName(event.target.value);onDirtyChange?.(true);setMessage('')}}><option value="">Printer default Windows</option>{printerName&&!printers.some(printer=>printer.name===printerName)&&<option value={printerName}>{printerName} (belum tersedia)</option>}{printers.map(printer=><option key={printer.name} value={printer.name}>{printer.name}{printer.isDefault?' - Default':''}</option>)}</AppSelect></label><Button variant="outline" disabled={printerBusy} onClick={()=>void reloadPrinters()}>{printerBusy?'Memuat printer...':'Muat ulang printer'}</Button>{printerError&&<FieldFeedback>{printerError}</FieldFeedback>}<p className="settings-help">Printer Windows mencetak ke perangkat pilihan setelah konfirmasi. Pilihan dialog membuka pengaturan cetak seperti biasa.</p></>}
      {isPrinter&&!windows&&<p className="settings-help">Daftar driver printer Windows tersedia pada aplikasi Windows. Di browser/Android, pilih printer melalui dialog cetak perangkat.</p>}
      {!isPrinter && <p className="settings-help">Tema diterapkan setelah disimpan. Tampilan nota cetak dan PDF tetap menggunakan kertas putih.</p>}
    </section>
    <div className="settings-form-actions"><Button onClick={() => void save()}>Simpan perubahan</Button>{message && <FieldFeedback tone={saveSucceeded?'success':'error'}>{message}</FieldFeedback>}{!native && <p className="settings-mode-note">Mode demo: perubahan disimpan pada data demo.</p>}</div>
  </div>
}

const previewTransaction: Transaction = {
  id: 'NC-CONTOH-025',
  customer: 'Dina Pratama',
  date: '2026-12-25T09:30:00+07:00',
  items: [
    { id: 'sample-copy', name: 'Fotokopi A4', quantity: 8, price: 300, paperSize: 'A4' },
    { id: 'sample-binding', name: 'Jilid spiral', quantity: 1, price: 4000 },
  ],
  discount: 500,
  status: 'Dalam proses',
  payments: [{ id: 'sample-dp', amount: 2000, date: '2026-12-25T09:35:00+07:00', method: 'Tunai' }],
  notes: 'Selesai sebelum pukul 15.00',
}

export function ReceiptTemplatePage({ onDirtyChange, embedded = false }: { onDirtyChange?: DirtyHandler; embedded?: boolean } = {}) {
  const { settings, updateSettings, native } = useDemo()
  const [draft, setDraft] = useState<AppSettings>(() => structuredClone(settings))
  const [message, setMessage] = useState('')
  const [saveSucceeded, setSaveSucceeded] = useState(false)
  const [marginInputs, setMarginInputs] = useState(() => ({
    top: String(settings.receiptTemplate.margins.top),
    right: String(settings.receiptTemplate.margins.right),
    bottom: String(settings.receiptTemplate.margins.bottom),
    left: String(settings.receiptTemplate.margins.left),
  }))
  const [validateMargins, setValidateMargins] = useState(false)
  const marginOptions = useRef<HTMLDetailsElement>(null)
  const template = draft.receiptTemplate
  const paperLabel=usePaperLabel()
  const updateTemplate = (patch: Partial<ReceiptTemplateSettings>) => {
    setDraft(current => ({ ...current, receiptTemplate: { ...current.receiptTemplate, ...patch } }))
    onDirtyChange?.(true)
    setMessage('')
  }
  const [numberingDate]=useState(()=>new Date())
  const resetMethod=draft.preferences.invoiceResetMethod??'continuous'
  const changeResetMethod=(invoiceResetMethod:InvoiceResetMethod)=>{setDraft(current=>({...current,preferences:{...current.preferences,invoiceResetMethod}}));onDirtyChange?.(true);setMessage('')}
  const changePrefix = (invoicePrefix: string) => {
    setDraft(current => ({ ...current, preferences: { ...current.preferences, invoicePrefix: invoicePrefix.toUpperCase() } }))
    onDirtyChange?.(true)
    setMessage('')
  }
  const save = async () => {
    setValidateMargins(true)
    const invalidSide = marginSides.find(side => !validMargin(marginInputs[side]))
    if (invalidSide) {
      setMessage('')
      if (marginOptions.current) {
        marginOptions.current.open = true
        marginOptions.current.querySelector<HTMLInputElement>(`[aria-label="Margin ${invalidSide}"]`)?.focus()
      }
      return
    }
    const nextSettings: AppSettings = { ...settings, receiptTemplate: draft.receiptTemplate, preferences: { ...settings.preferences, invoicePrefix: draft.preferences.invoicePrefix, invoiceResetMethod: resetMethod } }
    const saved = await updateSettings(nextSettings)
    setSaveSucceeded(saved)
    setMessage(saved ? 'Desain nota tersimpan.' : 'Desain nota gagal disimpan.')
    if (saved) onDirtyChange?.(false)
  }
  const setMargin = (side: keyof ReceiptTemplateSettings['margins'], value: string) => {
    setMarginInputs(current => ({ ...current, [side]: value }))
    onDirtyChange?.(true)
    setMessage('')
    if (validMargin(value)) updateTemplate({ margins: { ...template.margins, [side]: Number(value) } })
  }
  const previewSettings = useMemo(() => ({ ...settings, receiptTemplate: template }), [settings, template])
  const receipt = createReceiptDocument({...previewTransaction,id:invoiceNumberExample(draft.preferences.invoicePrefix,resetMethod,numberingDate)}, previewSettings)
  return <div className={`receipt-designer-page${embedded ? '' : ' page-content'}`}>{!embedded && <div className="page-heading"><div><div className="eyebrow">PREFERENSI</div><h1>Desain nota</h1><p>Atur bentuk nota yang terlihat oleh pelanggan.</p></div><PageBackButton fallback="/pengaturan"/></div>}<div className="receipt-designer-workspace">
    <div className="receipt-designer-editor">
      <section className="settings-form-section receipt-numbering">
        <div className="settings-section-title"><span className="settings-section-icon">NC</span><div><h3>Penomoran Nota</h3><p>Nomor yang sudah terbit tetap tidak berubah.</p></div></div>
        <div className="receipt-numbering-row grid grid-cols-2 gap-3 items-start">
          <label className="field"><span>Awalan nomor nota</span><input aria-label="Prefix nomor nota" maxLength={10} value={draft.preferences.invoicePrefix} onChange={event => changePrefix(event.target.value)}/></label>
          <div className="field">
            <span>Contoh nomor</span>
            <div className="receipt-numbering-example min-h-[32px] rounded-[7px] bg-slate-50 border border-slate-200/80 px-[11px] py-1 flex items-center justify-end sm:justify-start">
              <strong className="min-w-0 break-all font-mono text-sm leading-tight text-slate-800">{invoiceNumberExample(draft.preferences.invoicePrefix,resetMethod,numberingDate)}</strong>
            </div>
          </div>
        </div>
        <label className="field"><span>Metode reset nomor</span><AppSelect value={resetMethod} onChange={event=>changeResetMethod(event.target.value as InvoiceResetMethod)}>{invoiceResetOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</AppSelect><small>{resetMethod==='continuous'?'Nomor terus berurutan. Disarankan untuk memudahkan pencarian nota.':'Nomor dimulai kembali per periode waktu lokal. Periode dicantumkan agar nomor tetap unik.'}</small></label>
      </section>
    <section className="settings-form-section receipt-designer-config">
      <div className="settings-section-title"><span className="settings-section-icon">Aa</span><div><h3>Isi dan ukuran nota</h3><p>Atur nota yang dipakai untuk preview, cetak, dan PDF.</p></div></div>
      <div className="receipt-config-controls">
        <label className="field"><span>Ukuran nota</span><AppSelect value={template.paperFormat} onChange={event => updateTemplate({ paperFormat: event.target.value })}>{[...standardPaperSizes.map(paper=>paper.name), 'Thermal 58 mm', 'Thermal 80 mm', 'Custom'].map(size => <option key={size} value={size}>{paperLabel(size,size==='Custom'?[template.customWidthMm??210,template.customHeightMm??330]:undefined)}</option>)}</AppSelect></label>
        {template.paperFormat === 'Custom' && <div className="calc-two-fields"><label className="field"><span>Lebar custom (mm)</span><NumberInput min="30" max="500" step="1" value={template.customWidthMm ?? 210} onChange={event => updateTemplate({ customWidthMm: Number(event.target.value) })}/></label><label className="field"><span>Tinggi custom (mm)</span><NumberInput min="50" max="2000" step="1" value={template.customHeightMm ?? 330} onChange={event => updateTemplate({ customHeightMm: Number(event.target.value) })}/></label></div>}
        <label className="field"><span>Header nota</span><textarea rows={1} value={template.header} onChange={event => updateTemplate({ header: event.target.value })}/></label>
        <label className="field"><span>Footer nota</span><textarea rows={1} value={template.footer} onChange={event => updateTemplate({ footer: event.target.value })}/></label>
        <div className="receipt-template-options"><label><input type="checkbox" checked={template.showCustomer} onChange={event => updateTemplate({ showCustomer: event.target.checked })}/> Tampilkan nama pelanggan</label><label><input type="checkbox" checked={template.showNote} onChange={event => updateTemplate({ showNote: event.target.checked })}/> Tampilkan catatan pesanan</label></div>
        <details ref={marginOptions} className="receipt-margin-options"><summary>Atur margin (lanjutan)</summary><div className="calc-two-fields">{marginSides.map(side => <label className="field" key={side}><span>Margin {side} (mm)</span><NumberInput aria-label={`Margin ${side}`} inputMode="numeric" min="0" max="100" step="1" value={marginInputs[side]} aria-invalid={validateMargins && !validMargin(marginInputs[side])} aria-describedby={validateMargins && !validMargin(marginInputs[side]) ? `margin-${side}-error` : undefined} onChange={event => setMargin(side, event.target.value)} onBlur={() => { if (validMargin(marginInputs[side])) setMarginInputs(current => ({ ...current, [side]: String(Number(current[side])) })) }}/>{validateMargins && !validMargin(marginInputs[side]) && <small id={`margin-${side}-error`} className="form-error">Isi angka bulat 0–100 mm.</small>}</label>)}</div></details>
      </div>
      <div className="settings-form-actions"><Button onClick={() => void save()}>Simpan desain nota</Button><Button variant="outline" onClick={() => printReceipt(settings.preferences)}>Cetak preview</Button>{message && <FieldFeedback tone={saveSucceeded?'success':'error'}>{message}</FieldFeedback>}</div>
      {!native && <p className="settings-mode-note">Mode demo: perubahan disimpan pada data demo.</p>}
    </section>
    </div>
    <section className="receipt-preview-workspace" aria-label="Preview nota"><div className="receipt-preview-heading"><div><h3>Preview nota</h3><p>Contoh transaksi untuk memeriksa isi dan tata letak.</p></div><span className="badge blue">{template.paperFormat}</span></div><div className="receipt-preview-canvas"><div className="receipt-preview-frame"><ReceiptView document={receipt}/></div></div></section>
  </div></div>
}
