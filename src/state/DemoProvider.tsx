import {feedback} from '../platform/feedback'
import {transactionSavedMessage} from '../domain/actionFeedback'
import { serviceDeletionBlock } from '../domain/serviceDeletion'
import {refreshActivePanels} from '../platform/dataRefresh'
import { customerNameError } from '../domain/customerRequirement'
import { invoiceSessionStore } from '../repositories/InvoiceSessionRepository'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {availableCatalogServices} from '../domain/serviceAvailability'
import { DemoContext } from './demo-context'
import type { TransactionRepository } from '../repositories/TransactionRepository'
import type { CatalogData,CatalogRepository } from '../repositories/CatalogRepository'
import type { PaperSize, Service } from '../domain/models'
import { MockCatalogRepository } from '../repositories/mock/MockCatalogRepository'
import { MockSettingsRepository } from '../repositories/mock/MockSettingsRepository'
import type { SettingsRepository } from '../repositories/SettingsRepository'
import { defaultSettings } from '../domain/defaultSettings'

const fallbackCatalog = new MockCatalogRepository()
export function DemoProvider({ repository, catalogRepository = fallbackCatalog, settingsRepository = new MockSettingsRepository(), native = false, children }: { repository: TransactionRepository; catalogRepository?: CatalogRepository; settingsRepository?: SettingsRepository; native?: boolean; children: ReactNode }) {
  const [transactions, setTransactions] = useState<import('../domain/models').Transaction[]>([])
  const [customers, setCustomers] = useState<import('../domain/models').Customer[]>([])
  const [catalog, setCatalog] = useState<CatalogData>({ services: [], paperSizes: [] })
  const availableServices=useMemo(()=>availableCatalogServices(catalog.services),[catalog.services])
  const catalogRef = useRef(catalog)
  const committedCatalogRef = useRef(catalog)
  const catalogVersionRef = useRef(0)
  const catalogQueueRef = useRef<Promise<boolean>>(Promise.resolve(true))
  const [settings, setSettings] = useState(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [error, setErrorState] = useState('')
  const setError=useCallback((message:string,key='repository-error')=>{setErrorState(message);if(message)feedback.error(message,key)},[])

  useEffect(() => {
    let active = true
    void Promise.all([repository.list(), repository.customers(), catalogRepository.list(), settingsRepository.load()])
      .then(([nextTransactions, nextCustomers, nextCatalog, nextSettings]) => {
        if (!active) return
        setTransactions(nextTransactions); setCustomers(nextCustomers); catalogRef.current = nextCatalog; committedCatalogRef.current = nextCatalog; setCatalog(nextCatalog); setSettings(nextSettings); setError('')
      })
      .catch(reason => { if (active) setError(`Data lokal gagal dimuat: ${reason instanceof Error ? reason.message : String(reason)}`) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [repository, catalogRepository, settingsRepository, setError])

  const updateCatalog = async (services: Service[], paperSizes: PaperSize[]) => {
    const previous=catalogRef.current
    const catalogMessage=services.length<previous.services.length?'Layanan berhasil dihapus.':services.length>previous.services.length?'Layanan baru ditambahkan.':paperSizes.length>previous.paperSizes.length?'Ukuran kertas ditambahkan.':paperSizes.some(p=>previous.paperSizes.find(old=>old.id===p.id)?.default!==p.default)?'Ukuran kertas utama diperbarui.':undefined
    for(const removed of catalogRef.current.services.filter(service=>!services.some(next=>next.id===service.id))){
      const blocked=serviceDeletionBlock(removed,transactions,invoiceSessionStore.current)
      if(blocked){setError(blocked);return false}
    }
    const next = structuredClone({ ...previous,services, paperSizes })
    const version = ++catalogVersionRef.current
    catalogRef.current = next
    setCatalog(next)
    const operation = catalogQueueRef.current.catch(() => false).then(async () => {
      try {
        const saved = await catalogRepository.save(next)
        committedCatalogRef.current = saved
        if (version === catalogVersionRef.current) { catalogRef.current = saved; setCatalog(saved); setError('');if(catalogMessage)feedback.success(catalogMessage,'catalog-save') }
        return true
      } catch (reason) {
        if (version === catalogVersionRef.current) { catalogRef.current = committedCatalogRef.current; setCatalog(committedCatalogRef.current) }
        setError(`Katalog gagal disimpan: ${String(reason)}`,'catalog-save')
        return false
      }
    })
    catalogQueueRef.current = operation
    return operation
  }
  const refreshing=useRef(false)
  const refresh=async()=>{
    if(refreshing.current)return false
    refreshing.current=true
    try{
      await catalogQueueRef.current
      const [ts,cs,cat,st]=await Promise.all([repository.list(),repository.customers(),catalogRepository.list(),settingsRepository.load()])
      const same=<T,>(old:T,next:T)=>JSON.stringify(old)===JSON.stringify(next)?old:next
      setTransactions(old=>same(old,ts));setCustomers(old=>same(old,cs))
      setCatalog(old=>{const value=same(old,cat);catalogRef.current=value;committedCatalogRef.current=value;return value})
      setSettings(old=>same(old,st));await refreshActivePanels();setError('');return true
    }catch(reason){setError('Data belum dapat dimuat ulang: '+String(reason));return false}finally{refreshing.current=false}
  }
  const reset = () => {
    void Promise.all([repository.reset(), catalogRepository.reset()]).then(([nextTransactions, nextCatalog]) => { setTransactions(nextTransactions); setCatalog(nextCatalog); setError('') }).catch(reason => setError(`Reset data gagal: ${String(reason)}`))
  }
  const save = async (transaction: import('../domain/models').Transaction) => {
    if(!transactions.some(item=>item.id===transaction.id)&&customerNameError(transaction.customer)){setError(customerNameError(transaction.customer)!);return false}
    try { const next = await repository.save(transaction); setTransactions(next); setError(''); feedback.success(transactionSavedMessage(transactions.find(old=>old.id===transaction.id),transaction),'transaction-save'); return true }
    catch (reason) { setError(`Transaksi gagal disimpan: ${String(reason)}`,'transaction-save'); return false }
  }
  const saveAndGet = async (transaction: import('../domain/models').Transaction) => {
    if(!transactions.some(item=>item.id===transaction.id)&&customerNameError(transaction.customer)){setError(customerNameError(transaction.customer)!);return null}
    try {
      if (repository.saveAndGet) {
        const saved = await repository.saveAndGet(transaction)
        setTransactions(saved.transactions); setError(''); feedback.success(transactionSavedMessage(transactions.find(old=>old.id===transaction.id),saved.transaction),'transaction-save'); return saved.transaction
      }
      const next = await repository.save(transaction)
      const saved = next.find(item => item.id === transaction.id)
      setTransactions(next); setError('')
      if(saved)feedback.success(transactionSavedMessage(transactions.find(old=>old.id===transaction.id),saved),'transaction-save')
      return saved ?? null
    } catch (reason) { setError(`Transaksi gagal disimpan: ${String(reason)}`,'transaction-save'); return null }
  }
  const saveCustomer = (customer: import('../domain/models').Customer) => Promise.resolve().then(()=>repository.saveCustomer(customer)).then(next => { setCustomers(next); setError(''); feedback.success('Pelanggan berhasil disimpan.','customer-save'); return true }).catch(reason => { setError(`Pelanggan gagal disimpan: ${String(reason)}`); return false })
  const deactivateCustomer = (id: string) => Promise.resolve().then(()=>repository.deactivateCustomer(id)).then(next => { setCustomers(next); setError(''); feedback.success('Pelanggan dinonaktifkan.','customer-save'); return true }).catch(reason => { setError(`Pelanggan gagal dinonaktifkan: ${String(reason)}`); return false })
  const updateSettings = (next: import('../domain/models').AppSettings) => Promise.resolve().then(()=>settingsRepository.save(next)).then(saved => { setSettings(saved); setError(''); feedback.success('Pengaturan berhasil disimpan.','settings-save'); return true }).catch(reason => { setError(`Pengaturan gagal disimpan: ${String(reason)}`,'settings-save'); return false })
  const removeDraft = (id: string) => {
    return Promise.resolve().then(()=>repository.removeDraft(id)).then(next => { setTransactions(next); setError(''); feedback.success('Draft nota berhasil dihapus.','transaction-delete'); return true }).catch(reason => { setError(`Draft gagal dihapus: ${String(reason)}`); return false })
  }
  const lifecycle = async (operation: () => ReturnType<TransactionRepository['list']>,message:string) => {
    try { const next = await operation(); setTransactions(next); setError(''); feedback.success(message,'transaction-lifecycle'); return true }
    catch (reason) { setError(`Transaksi gagal diperbarui: ${String(reason)}`); return false }
  }
  const addPayment=(request:import('../domain/transactionPolicy').AddPaymentRequest)=>lifecycle(()=>repository.addPayment(request),'Pembayaran berhasil disimpan.')
  const cancelPayment=(request:import('../domain/transactionPolicy').CancelPaymentRequest)=>lifecycle(()=>repository.cancelPayment(request),'Pembayaran dibatalkan; riwayat tetap tersimpan.')
  const moveToTrash = (id: string, reason?: string) => lifecycle(() => repository.moveToTrash(id, reason),'Nota dipindahkan ke Tempat Sampah.')
  const restoreFromTrash = (id: string) => lifecycle(() => repository.restoreFromTrash(id),'Nota berhasil dikembalikan dari Tempat Sampah.')
  const purgeFromTrash = (id: string, confirmation: string) => lifecycle(() => repository.purgeFromTrash(id, confirmation),'Nota berhasil dihapus permanen.')

  const readTransaction=async(id:string)=>(await repository.list()).find(t=>t.id===id)
  return <DemoContext.Provider value={{ readTransaction,addPayment,cancelPayment,transactions, customers, services: availableServices, paperSizes: catalog.paperSizes, settings, loading, error, native, reportError: setError, refresh, updateCatalog, updateSettings, saveCustomer, deactivateCustomer, reset, save, saveAndGet, removeDraft, moveToTrash, restoreFromTrash, purgeFromTrash }}>{children}</DemoContext.Provider>
}
