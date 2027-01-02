import {PageBackButton} from './components/ui/page-back-button'
import {CatalogPriceGate} from './features/services/CatalogPriceGate'
import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { invoke, isTauri } from '@tauri-apps/api/core'
import { DemoProvider } from './state/DemoProvider'
import { useDemo } from './state/demo-context'
import { createRepositories } from './repositories/sqlite/SqliteRepositories'
import { AppShell } from './components/layout/AppShell'
import { Dashboard } from './features/dashboard/Dashboard'
import { CalculatorPage } from './features/calculator/CalculatorPage'
import { InvoiceBuilder } from './features/invoice/InvoiceBuilder'
import { InvoiceSessionGate } from './features/invoice/InvoiceSessionGate'
import { ModulePlaceholder } from './features/navigation/ModulePlaceholder'
import { OrdersPage } from './features/orders/OrdersPage'
import { ServicesPage } from './features/services/ServicesPage'
import { BackupPage } from './features/settings/BackupPage'
import { LicensePage } from './features/settings/PrototypePages'
import { ReceiptTemplatePage, ProfileSettingsPage } from './features/settings/PersistentPreferences'
import { SettingsPage } from './features/settings/SettingsHub'
import { TransactionWorkspace, LegacyPaymentsRoute } from './features/invoice/TransactionWorkspace'
import { ReportsPage } from './features/reports/ReportsPage'
import {driveSchedule,startDriveScheduleTriggers} from './platform/driveSchedule'
import {nativeDriveBackup} from './platform/nativeDriveBackup'
const repositories = createRepositories(isTauri())
function BackupScheduler() {
  const { native, loading, reportError } = useDemo()
  useEffect(()=>{
    if(!native||loading)return
    let stop:(()=>void)|undefined,active=true
    void nativeDriveBackup.available().then(result=>{if(active&&result.available)stop=startDriveScheduleTriggers(driveSchedule)}).catch(()=>{})
    return()=>{active=false;stop?.()}
  },[native,loading])
  useEffect(() => {
    if (!native || loading) return
    let active = true
    let running = false
    const check = async () => {
      if (running) return
      running = true
      try { await invoke('run_scheduled_backup') }
      catch { if (active) reportError('Cadangan otomatis gagal. Periksa lokasi penyimpanan di Pengaturan → Cadangan data.') }
      finally { running = false }
    }
    check()
    const timer = window.setInterval(check, 30 * 60 * 1000)
    return () => { active = false; window.clearInterval(timer) }
  }, [native, loading, reportError])
  return null
}
function BackupRoute(){return <div className="page-content"><header className="page-heading"><div><h1>Cadangan data</h1><p>Pilihan dan status cadangan.</p></div><PageBackButton fallback="/pengaturan"/></header><BackupPage/></div>}
export default function App() {
  return <DemoProvider repository={repositories.transactions} catalogRepository={repositories.catalog} settingsRepository={repositories.settings} native={isTauri()}><BackupScheduler/><BrowserRouter><InvoiceSessionGate><Routes><Route element={<AppShell />}><Route index element={<Dashboard />} /><Route path="/kalkulator" element={<CalculatorPage />} /><Route path="/buat-nota" element={<CatalogPriceGate><InvoiceBuilder /></CatalogPriceGate>} /><Route path="/transaksi" element={<TransactionWorkspace />} /><Route path="/pesanan" element={<OrdersPage />} /><Route path="/pembayaran" element={<LegacyPaymentsRoute />} /><Route path="/layanan" element={<ServicesPage />} /><Route path="/template" element={<ReceiptTemplatePage />} /><Route path="/laporan" element={<ReportsPage />} /><Route path="/pengaturan" element={<SettingsPage />} /><Route path="/pengaturan/profil" element={<ProfileSettingsPage />} /><Route path="/backup" element={<BackupRoute />} /><Route path="/lisensi" element={<LicensePage />} /><Route path="*" element={<ModulePlaceholder title="Halaman tidak ditemukan" missing />} /></Route></Routes></InvoiceSessionGate></BrowserRouter></DemoProvider>
}

