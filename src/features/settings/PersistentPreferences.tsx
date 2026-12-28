import { usePaperLabel } from '../../components/ui/use-paper-label'
import { standardPaperSizes } from '../../domain/paperSizes'
import { AppSelect } from '../../components/ui/app-select'
import { FieldFeedback } from '../../components/ui/field-feedback'
import { NumberInput } from '../../components/ui/number-input'
import { printReceipt } from '../../platform/receiptPrint'
import { useMemo, useRef, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { open } from '@tauri-apps/plugin-dialog'
import { Building2, MonitorCog, Printer } from 'lucide-react'
import { Button } from '../../components/ui/button'
import type { AppSettings, ReceiptTemplateSettings, Transaction } from '../../domain/models'
import { createReceiptDocument } from '../../domain/receiptDocument'
import { useDemo } from '../../state/demo-context'
import { ReceiptView } from '../receipt/ReceiptView'
import { logoDataUrl } from '../../platform/logoDataUrl'

type DirtyHandler = (dirty: boolean) => void
const marginSides = ['top', 'right', 'bottom', 'left'] as const
const validMargin = (value: string) => value.trim() !== '' && Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) <= 100

export function ProfileSettingsPage({ onDirtyChange, embedded = false }: { onDirtyChange?: DirtyHandler; embedded?: boolean } = {}) {
  const { settings, updateSettings, native } = useDemo()
  const [draft, setDraft] = useState<AppSettings>(() => structuredClone(settings))
  const [message, setMessage] = useState('')
  const change = (patch: Partial<AppSettings['businessProfile']>) => {
    setDraft(current => ({ ...current, businessProfile: { ...current.businessProfile, ...patch } }))
    onDirtyChange?.(true)
    setMessage('')
  }
  const changePrefix = (invoicePrefix: string) => {
    setDraft(current => ({ ...current, preferences: { ...current.preferences, invoicePrefix: invoicePrefix.toUpperCase() } }))
    onDirtyChange?.(true)
    setMessage('')
  }
  const save = async () => {
    const saved = await updateSettings(draft)
    setMessage(saved ? 'Profil usaha tersimpan.' : 'Profil usaha gagal disimpan.')
    if (saved) onDirtyChange?.(false)
  }
  return <div className={`settings-form-stack${embedded ? '' : ' page-content'}`}>{!embedded && <div className="page-heading"><div><div className="eyebrow">USAHA</div><h1>Profil usaha</h1><p>Identitas usaha dan nomor nota.</p></div></div>}
    <section className="settings-form-section">
      <div className="settings-section-title"><Building2 size={18}/><div><h3>Identitas usaha</h3><p>Informasi ini dipakai pada NotaCopy dan nota pelanggan.</p></div></div>
      <div className="settings-form-grid">
        <label className="field"><span>Nama usaha</span><input value={draft.businessProfile.name} onChange={event => change({ name: event.target.value })} placeholder="Contoh: Fotokopi Jaya"/></label>
        <label className="field"><span>Nomor WhatsApp</span><input value={draft.businessProfile.whatsapp} onChange={event => change({ whatsapp: event.target.value })} placeholder="08xxxxxxxxxx"/></label>
        <label className="field settings-field-wide"><span>Alamat</span><textarea aria-label="Alamat" rows={2} value={draft.businessProfile.address} onChange={event => change({ address: event.target.value })} placeholder="Alamat usaha"/></label>
      </div>
    </section>
    <section className="settings-form-section">
      <div className="settings-section-title"><span className="settings-section-icon">NC</span><div><h3>Nomor nota</h3><p>Nomor yang sudah terbit tetap tidak berubah.</p></div></div>
      <label className="field settings-prefix-field"><span>Awalan nomor nota</span><input aria-label="Prefix nomor nota" maxLength={10} value={draft.preferences.invoicePrefix} onChange={event => changePrefix(event.target.value)}/></label>
    </section>
    <div className="settings-form-actions"><Button onClick={() => void save()}>Simpan perubahan</Button>{message && <FieldFeedback tone="success">{message}</FieldFeedback>}</div>
    {!native && <p className="settings-mode-note">Mode demo: perubahan disimpan pada data demo.</p>}
  </div>
}

export function PreferenceSettingsPage({ category, onDirtyChange }: { category: 'printer' | 'appearance'; onDirtyChange?: DirtyHandler }) {
  const { settings, updateSettings, native } = useDemo()
  const [value, setValue] = useState<string>(category === 'printer' ? settings.preferences.printerPreference : settings.preferences.appearance)
  const [message, setMessage] = useState('')
  const isPrinter = category === 'printer'
  const save = async () => {
    const preferences = isPrinter
      ? { ...settings.preferences, printerPreference: value as AppSettings['preferences']['printerPreference'] }
      : { ...settings.preferences, appearance: value as AppSettings['preferences']['appearance'] }
    const saved = await updateSettings({ ...settings, preferences })
    setMessage(saved ? 'Preferensi tersimpan.' : 'Preferensi gagal disimpan.')
    if (saved) onDirtyChange?.(false)
  }
  return <div className="settings-form-stack">
    <section className="settings-form-section">
      <div className="settings-section-title">{isPrinter ? <Printer size={18}/> : <MonitorCog size={18}/>}<div><h3>{isPrinter ? 'Pilihan cetak' : 'Tampilan aplikasi'}</h3><p>{isPrinter ? 'Pilih dialog yang dibuka saat mencetak nota.' : 'Pilih tampilan yang nyaman digunakan.'}</p></div></div>
      <label className="field settings-preference-field"><span>{isPrinter ? 'Dialog cetak' : 'Tema'}</span><AppSelect value={value} onChange={event => { setValue(event.target.value); onDirtyChange?.(true); setMessage('') }}>{isPrinter ? <><option>Dialog cetak Windows</option><option>Dialog cetak browser</option><option>Printer native belum tersedia</option></> : <><option>Terang</option><option>Gelap</option></>}</AppSelect></label>
      {isPrinter && <p className="settings-help">Pilihan dialog ini tersimpan sebagai preferensi. Pemilihan perangkat tetap dilakukan melalui dialog cetak yang tersedia.</p>}
      {!isPrinter && <p className="settings-help">Preferensi tema tersimpan. Mode gelap belum diterapkan pada seluruh tampilan aplikasi.</p>}
    </section>
    <div className="settings-form-actions"><Button onClick={() => void save()}>Simpan perubahan</Button>{message && <FieldFeedback tone="success">{message}</FieldFeedback>}</div>
    {!native && <p className="settings-mode-note">Mode demo: perubahan disimpan pada data demo.</p>}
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
  const [error, setError] = useState('')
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
  const updateLogo = (logoDataUrl?: string) => {
    setDraft(current => ({ ...current, businessProfile: { ...current.businessProfile, logoDataUrl } }))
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
    const nextSettings: AppSettings = { ...settings, businessProfile: { ...settings.businessProfile, logoDataUrl: draft.businessProfile.logoDataUrl }, receiptTemplate: draft.receiptTemplate }
    const saved = await updateSettings(nextSettings)
    setMessage(saved ? 'Desain nota tersimpan.' : 'Desain nota gagal disimpan.')
    if (saved) onDirtyChange?.(false)
  }
  const chooseLogo = async () => {
    setError('')
    try {
      const selected = await open({ multiple: false, directory: false, filters: [{ name: 'Gambar', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }] })
      if (!selected || Array.isArray(selected)) return
      const bytes = await invoke<number[]>('read_logo_file', { path: selected })
      updateLogo(logoDataUrl(bytes))
    } catch (failure) { setError(failure instanceof Error ? failure.message : String(failure)) }
  }
  const uploadLogo = (file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) { setError('Pilih file gambar berukuran maksimal 2 MB.'); return }
    const reader = new FileReader()
    reader.onload = () => { updateLogo(String(reader.result)); setError('') }
    reader.onerror = () => setError('Logo tidak dapat dibaca.')
    reader.readAsDataURL(file)
  }
  const setMargin = (side: keyof ReceiptTemplateSettings['margins'], value: string) => {
    setMarginInputs(current => ({ ...current, [side]: value }))
    onDirtyChange?.(true)
    setMessage('')
    if (validMargin(value)) updateTemplate({ margins: { ...template.margins, [side]: Number(value) } })
  }
  const previewSettings = useMemo(() => ({ ...settings, businessProfile: { ...settings.businessProfile, logoDataUrl: draft.businessProfile.logoDataUrl }, receiptTemplate: template }), [settings, draft.businessProfile.logoDataUrl, template])
  const receipt = createReceiptDocument(previewTransaction, previewSettings)
  return <div className={`receipt-designer-page${embedded ? '' : ' page-content'}`}>{!embedded && <div className="page-heading"><div><div className="eyebrow">PREFERENSI</div><h1>Desain nota</h1><p>Atur bentuk nota yang terlihat oleh pelanggan.</p></div></div>}<div className="receipt-designer-workspace">
    <section className="settings-form-section receipt-designer-config">
      <div className="settings-section-title"><span className="settings-section-icon">Aa</span><div><h3>Isi dan ukuran nota</h3><p>Atur nota yang dipakai untuk preview, cetak, dan PDF.</p></div></div>
      <div className="receipt-config-controls">
        {native ? <Button variant="outline" onClick={() => void chooseLogo()}>Pilih logo dari file</Button> : <label className="field"><span>Logo usaha (maksimal 2 MB)</span><input type="file" accept="image/*" onChange={event => uploadLogo(event.target.files?.[0])}/></label>}
        {draft.businessProfile.logoDataUrl && <Button variant="outline" onClick={() => updateLogo(undefined)}>Hapus logo</Button>}
        <label className="field"><span>Ukuran nota</span><AppSelect value={template.paperFormat} onChange={event => updateTemplate({ paperFormat: event.target.value })}>{[...standardPaperSizes.map(paper=>paper.name), 'Thermal 58 mm', 'Thermal 80 mm', 'Custom'].map(size => <option key={size} value={size}>{paperLabel(size,size==='Custom'?[template.customWidthMm??210,template.customHeightMm??330]:undefined)}</option>)}</AppSelect></label>
        {template.paperFormat === 'Custom' && <div className="calc-two-fields"><label className="field"><span>Lebar custom (mm)</span><NumberInput min="30" max="500" step="1" value={template.customWidthMm ?? 210} onChange={event => updateTemplate({ customWidthMm: Number(event.target.value) })}/></label><label className="field"><span>Tinggi custom (mm)</span><NumberInput min="50" max="2000" step="1" value={template.customHeightMm ?? 330} onChange={event => updateTemplate({ customHeightMm: Number(event.target.value) })}/></label></div>}
        <label className="field"><span>Header nota</span><textarea rows={2} value={template.header} onChange={event => updateTemplate({ header: event.target.value })}/></label>
        <label className="field"><span>Footer nota</span><textarea rows={2} value={template.footer} onChange={event => updateTemplate({ footer: event.target.value })}/></label>
        <div className="receipt-template-options"><label><input type="checkbox" checked={template.showCustomer} onChange={event => updateTemplate({ showCustomer: event.target.checked })}/> Tampilkan nama pelanggan</label><label><input type="checkbox" checked={template.showNote} onChange={event => updateTemplate({ showNote: event.target.checked })}/> Tampilkan catatan pesanan</label></div>
        <details ref={marginOptions} className="receipt-margin-options"><summary>Atur margin (lanjutan)</summary><div className="calc-two-fields">{marginSides.map(side => <label className="field" key={side}><span>Margin {side} (mm)</span><NumberInput aria-label={`Margin ${side}`} inputMode="numeric" min="0" max="100" step="1" value={marginInputs[side]} aria-invalid={validateMargins && !validMargin(marginInputs[side])} aria-describedby={validateMargins && !validMargin(marginInputs[side]) ? `margin-${side}-error` : undefined} onChange={event => setMargin(side, event.target.value)} onBlur={() => { if (validMargin(marginInputs[side])) setMarginInputs(current => ({ ...current, [side]: String(Number(current[side])) })) }}/>{validateMargins && !validMargin(marginInputs[side]) && <small id={`margin-${side}-error`} className="form-error">Isi angka bulat 0–100 mm.</small>}</label>)}</div></details>
      </div>
      {error && <p role="alert" className="form-error">{error}</p>}
      <div className="settings-form-actions"><Button onClick={() => void save()}>Simpan desain nota</Button><Button variant="outline" onClick={() => printReceipt()}>Cetak preview</Button>{message && <FieldFeedback tone="success">{message}</FieldFeedback>}</div>
      {!native && <p className="settings-mode-note">Mode demo: perubahan disimpan pada data demo.</p>}
    </section>
    <section className="receipt-preview-workspace" aria-label="Preview nota"><div className="receipt-preview-heading"><div><h3>Preview nota</h3><p>Contoh transaksi untuk memeriksa isi dan tata letak.</p></div><span className="badge blue">{template.paperFormat}</span></div><div className="receipt-preview-canvas"><div className="receipt-preview-frame"><ReceiptView document={receipt}/></div></div></section>
  </div></div>
}
