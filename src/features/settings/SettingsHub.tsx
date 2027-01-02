import {PageBackButton} from '../../components/ui/page-back-button'
import './settings-desktop-tabs.css'
import {useAppVersion} from '../../platform/appVersion'
import { confirmDialog } from '../../platform/appDialog'
import { useCallback, useEffect, useState } from 'react'
import {useBackLayer} from '../../components/ui/useBackLayer'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { ArrowLeft, Building2, BriefcaseBusiness, FileText, GraduationCap, HardDrive, Info, KeyRound, Landmark, Pencil, Printer, ReceiptText, UserPlus, UserRound, Users, UserX } from 'lucide-react'
import { AppSelect } from '../../components/ui/app-select'
import { Pagination } from '../../components/ui/pagination'
import { paginateItems } from '../../lib/pagination'
import { Button } from '../../components/ui/button'
import type { Customer } from '../../domain/models'
import { ServicesPage } from '../services/ServicesPage'
import { useDemo } from '../../state/demo-context'
import { BackupPage } from './BackupPage'
import { LicensePage } from './PrototypePages'
import { PreferenceSettingsPage, ProfileSettingsPage, ReceiptTemplatePage } from './PersistentPreferences'

type CategoryId = 'profile' | 'services' | 'paper' | 'customers' | 'receipt' | 'printer' | 'backup' | 'license' | 'about'
type Category = { id: CategoryId; label: string; description: string; icon: LucideIcon }
const settingGroups: { title: string; categories: Category[] }[] = [
  { title: 'Usaha', categories: [
    { id: 'profile', label: 'Profil usaha', description: 'Foto, logo dan identitas usaha', icon: Building2 },
    { id: 'services', label: 'Layanan & harga', description: 'Tarif dan layanan yang dijual', icon: BriefcaseBusiness },
    { id: 'paper', label: 'Ukuran kertas', description: 'Ukuran aktif dan pilihan utama', icon: FileText },
    { id: 'customers', label: 'Pelanggan', description: 'Daftar pelanggan tersimpan', icon: Users },
  ] },
  { title: 'Preferensi', categories: [
    { id: 'receipt', label: 'Desain nota', description: 'Penomoran, ukuran dan isi nota', icon: ReceiptText },
    { id: 'printer', label: 'Printer', description: 'Pilihan dialog cetak', icon: Printer },
  ] },
  { title: 'Sistem', categories: [
    { id: 'backup', label: 'Cadangan data', description: 'Pilihan dan status cadangan', icon: HardDrive },
    { id: 'license', label: 'Lisensi', description: 'Informasi Basic dan Pro', icon: KeyRound },
    { id: 'about', label: 'Tentang aplikasi', description: 'Versi dan informasi NotaCopy', icon: Info },
  ] },
]
const allCategories = settingGroups.flatMap(group => group.categories)

export function SettingsPage() {
  const version=useAppVersion()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const fromCalculator = searchParams.get('dari') === 'kalkulator'
  const location = useLocation()
  const selectedCategory = allCategories.find(category => category.id === searchParams.get('bagian'))?.id ?? null
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [name, setName] = useState('')
  const [kind, setKind] = useState<Customer['kind']>('Pelanggan')
  const [id, setId] = useState('')
  const [customerPage, setCustomerPage] = useState(1)
  const [customerMessage, setCustomerMessage] = useState('')
  const { native, customers, saveCustomer, deactivateCustomer } = useDemo()
  const selected = allCategories.find(category => category.id === selectedCategory)

  const chooseCategory = useCallback(async (next: CategoryId | null) => {
    if (next === selectedCategory) return
    if (hasUnsavedChanges && !await confirmDialog('Buang perubahan?', 'Perubahan belum disimpan. Pindah bagian dan buang perubahan?', 'Buang perubahan')) return
    setHasUnsavedChanges(false)
    if(next===null&&location.state?.settingsDetailEntry){navigate(-1);return}
    setSearchParams(next ? { bagian:next } : {}, { replace:selectedCategory!==null||next===null, state:next?{settingsDetailEntry:selectedCategory===null||location.state?.settingsDetailEntry===true}:null })
  },[selectedCategory,hasUnsavedChanges,location.state,navigate,setSearchParams])
  useBackLayer(selectedCategory!==null,()=>{void chooseCategory(null)})
  useEffect(()=>{
    const openList=()=>{void chooseCategory(null)}
    window.addEventListener('notacopy:settings-home',openList)
    return()=>window.removeEventListener('notacopy:settings-home',openList)
  },[chooseCategory])

  const customerIcon = (kind: string) => {
    const normalized = kind.toLowerCase()
    if (normalized.includes('sekolah') || normalized.includes('kampus')) return <GraduationCap size={17} aria-hidden="true"/>
    if (normalized.includes('kantor')) return <Building2 size={17} aria-hidden="true"/>
    if (normalized.includes('instansi') || normalized.includes('dinas')) return <Landmark size={17} aria-hidden="true"/>
    return <UserRound size={17} aria-hidden="true"/>
  }

  const content = (category: CategoryId) => {
    if (category === 'profile') return <ProfileSettingsPage embedded onDirtyChange={setHasUnsavedChanges}/>
    if (category === 'services') return <ServicesPage onDirtyChange={setHasUnsavedChanges} focus="services" initialServiceId={searchParams.get('layanan') ?? undefined} initialPaper={searchParams.get('kertas') ?? undefined} focusWholesale={location.hash === '#harga-grosir'}/>
    if (category === 'paper') return <ServicesPage focus="papers"/>
    if (category === 'printer') return <PreferenceSettingsPage key={category} category={category} onDirtyChange={setHasUnsavedChanges}/>
    if (category === 'receipt') return <ReceiptTemplatePage embedded onDirtyChange={setHasUnsavedChanges}/>
    if (category === 'backup') return <BackupPage/>
    if (category === 'license') return <LicensePage embedded/>
    if (category === 'about') return <section className="settings-about"><h3>NotaCopy</h3><p>Versi {version} · Nota untuk usaha fotokopi dan print.</p><p>Profil usaha, layanan dan tarif, nota, pembayaran, cadangan data, serta tema terang dan gelap.</p><span className="badge blue">{native ? 'Data tersimpan di perangkat' : 'Pratinjau web ? Data demo'}</span></section>
    const activeCustomers = customers.filter(customer => customer.active)
    const pagedCustomers = paginateItems(activeCustomers, customerPage)
    return <section className="settings-customer-panel">
      <div className="settings-customer-form"><h3 className="flex items-center gap-2"><UserPlus size={16} className="text-blue-600 shrink-0" aria-hidden="true"/>Pelanggan baru / ubah pelanggan</h3><label className="field"><span>Nama pelanggan</span><input value={name} onChange={event => setName(event.target.value)} placeholder="Contoh: Toko Sinar"/></label><label className="field"><span>Jenis pelanggan</span><AppSelect value={kind} onChange={event => setKind(event.target.value as Customer['kind'])}><option value="Pelanggan">Perorangan</option><option value="Sekolah">Sekolah</option><option value="Kantor">Kantor</option><option value="Instansi">Instansi</option></AppSelect></label>
        <div className="settings-customer-actions"><Button disabled={!name.trim()} onClick={async () => { if (await saveCustomer({ id: id || crypto.randomUUID(), name: name.trim(), kind, phone: customers.find(customer => customer.id === id)?.phone, active: true })) { setName(''); setKind('Pelanggan'); setId(''); setCustomerMessage('Pelanggan tersimpan.') } }}><Users size={15}/>Simpan pelanggan</Button>{id && <Button variant="outline" onClick={() => { setId(''); setName(''); setKind('Pelanggan') }}>Batal ubah</Button>}</div>
      </div>
      {customerMessage && <p role="status" className="settings-success">{customerMessage}</p>}
      <div className="settings-customer-directory"><div className="settings-customer-directory-head"><h3 className="flex items-center gap-2"><Users size={16} className="text-blue-600 shrink-0" aria-hidden="true"/>Daftar pelanggan</h3><span className="count-badge">{activeCustomers.length} aktif</span></div><div className="settings-customer-list">{pagedCustomers.items.map(customer => <article className="customer-setting-row" key={customer.id}><span className="customer-setting-icon">{customerIcon(customer.kind)}</span><div className="customer-setting-copy"><strong>{customer.name}</strong><small>{customer.kind === 'Pelanggan' ? 'Perorangan' : customer.kind}{customer.phone ? ` · ${customer.phone}` : ''}</small></div><div className="customer-setting-actions"><Button variant="outline" size="compact" className="action-edit gap-1.5" aria-label={`Ubah ${customer.name}`} title="Ubah pelanggan" onClick={() => { setId(customer.id); setName(customer.name); setKind(customer.kind) }}><Pencil size={14} aria-hidden="true"/><span className="customer-action-label">Ubah</span></Button><Button variant="outline" size="compact" className="action-danger gap-1.5" aria-label={`Nonaktifkan ${customer.name}`} title="Nonaktifkan pelanggan" onClick={async () => { if (await confirmDialog('Nonaktifkan pelanggan?', 'Histori transaksi tetap tersimpan.', 'Nonaktifkan')) void deactivateCustomer(customer.id) }}><UserX size={14} aria-hidden="true"/><span className="customer-action-label">Nonaktifkan</span></Button></div></article>)}</div>
      <Pagination page={pagedCustomers.page} totalItems={activeCustomers.length} onPageChange={setCustomerPage} itemLabel="pelanggan"/>
      {!activeCustomers.length && <p className="settings-empty">Belum ada pelanggan tersimpan. Nama pelanggan tetap opsional saat membuat nota.</p>}</div>
    </section>
  }

  return <main data-unsaved={hasUnsavedChanges} className={`page-content settings-page ${selected ? 'settings-has-selection' : ''}`}>
    <header className="page-heading settings-page-title"><div><div className="eyebrow">PREFERENSI TOKO</div><h1>Pengaturan</h1><p>Atur usaha dan pilihan aplikasi.</p></div>{selected&&<>{fromCalculator ? <button data-action="neutral" type="button" className="header-back-icon" aria-label="Kembali ke kalkulator" title="Kembali ke kalkulator" onClick={()=>navigate('/kalkulator')}><ArrowLeft size={18}/></button>:<button data-action="neutral" type="button" className="header-back-icon" aria-label="Kembali ke pengaturan" title="Kembali ke pengaturan" onClick={()=>chooseCategory(null)}><ArrowLeft size={18}/></button>}</>}{!selected&&<PageBackButton/>}</header>
    <div className="settings-workspace">
      <nav className="settings-navigation" aria-label="Kategori pengaturan">{settingGroups.map(group => <section className="settings-nav-group" key={group.title}><h2>{group.title}</h2>{group.categories.map(category => { const Icon = category.icon; return <button data-action="neutral" type="button" key={category.id} className={`settings-nav-item ${selectedCategory === category.id ? 'selected' : ''}`} aria-current={selectedCategory === category.id ? 'page' : undefined} onClick={() => chooseCategory(category.id)}><span className="settings-nav-icon"><Icon size={18}/></span><span className="settings-nav-copy"><strong>{category.label}</strong><small>{category.description}</small></span></button> })}</section>)}</nav>
      <section className="settings-content-panel" aria-live="polite">
        {selected ? (() => { const SelectedIcon = selected.icon; return <>
          <header className="settings-content-heading"><div className="flex items-center gap-3"><span className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 grid place-items-center shrink-0"><SelectedIcon size={20} aria-hidden="true"/></span><div><h2>{selected.label}</h2><p>{selected.description}</p></div></div></header>
          <div className="settings-content-body">{content(selected.id)}</div>
        </> })() : <div className="settings-empty-prompt"><span className="settings-empty-icon"><Info size={21}/></span><h2>Pilih pengaturan</h2><p>Pilih kategori di sebelah kiri untuk melihat atau mengubah isinya.</p></div>}
      </section>
    </div>
  </main>
}
