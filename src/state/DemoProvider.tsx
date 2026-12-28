import { serviceDeletionBlock } from '../domain/serviceDeletion'
import { customerNameError } from '../domain/customerRequirement'
import { invoiceSessionStore } from '../repositories/InvoiceSessionRepository'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { DemoContext } from './demo-context'
import type { TransactionRepository } from '../repositories/TransactionRepository'
import type { CatalogRepository } from '../repositories/CatalogRepository'
import type { PaperSize, Service } from '../domain/models'
import { MockCatalogRepository } from '../repositories/mock/MockCatalogRepository'
import { MockSettingsRepository } from '../repositories/mock/MockSettingsRepository'
import type { SettingsRepository } from '../repositories/SettingsRepository'
import { defaultSettings } from '../domain/defaultSettings'

const fallbackCatalog = new MockCatalogRepository()
export function DemoProvider({ repository, catalogRepository = fallbackCatalog, settingsRepository = new MockSettingsRepository(), native = false, children }: { repository: TransactionRepository; catalogRepository?: CatalogRepository; settingsRepository?: SettingsRepository; native?: boolean; children: ReactNode }) {
  const [transactions, setTransactions] = useState<import('../domain/models').Transaction[]>([])
  const [customers, setCustomers] = useState<import('../domain/models').Customer[]>([])
  const [catalog, setCatalog] = useState<{ services: Service[]; paperSizes: PaperSize[] }>({ services: [], paperSizes: [] })
  const catalogRef = useRef(catalog)
  const committedCatalogRef = useRef(catalog)
  const catalogVersionRef = useRef(0)
  const catalogQueueRef = useRef<Promise<boolean>>(Promise.resolve(true))
  const [settings, setSettings] = useState(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
  }, [repository, catalogRepository, settingsRepository])

  const updateCatalog = async (services: Service[], paperSizes: PaperSize[]) => {
    for(const removed of catalogRef.current.services.filter(service=>!services.some(next=>next.id===service.id))){
      const blocked=serviceDeletionBlock(removed,transactions,invoiceSessionStore.current)
      if(blocked){setError(blocked);return false}
    }
    const next = structuredClone({ services, paperSizes })
    const version = ++catalogVersionRef.current
    catalogRef.current = next
    setCatalog(next)
    const operation = catalogQueueRef.current.catch(() => false).then(async () => {
      try {
        const saved = await catalogRepository.save(next)
        committedCatalogRef.current = saved
        if (version === catalogVersionRef.current) { catalogRef.current = saved; setCatalog(saved); setError('') }
        return true
      } catch (reason) {
        if (version === catalogVersionRef.current) { catalogRef.current = committedCatalogRef.current; setCatalog(committedCatalogRef.current) }
        setError(`Katalog gagal disimpan: ${String(reason)}`)
        return false
      }
    })
    catalogQueueRef.current = operation
    return operation
  }
  const reset = () => {
    void Promise.all([repository.reset(), catalogRepository.reset()]).then(([nextTransactions, nextCatalog]) => { setTransactions(nextTransactions); setCatalog(nextCatalog); setError('') }).catch(reason => setError(`Reset data gagal: ${String(reason)}`))
  }
  const save = async (transaction: import('../domain/models').Transaction) => {
    if(!transactions.some(item=>item.id===transaction.id)&&customerNameError(transaction.customer)){setError(customerNameError(transaction.customer)!);return false}
    try { const next = await repository.save(transaction); setTransactions(next); setError(''); return true }
    catch (reason) { setError(`Transaksi gagal disimpan: ${String(reason)}`); return false }
  }
  const saveAndGet = async (transaction: import('../domain/models').Transaction) => {
    if(!transactions.some(item=>item.id===transaction.id)&&customerNameError(transaction.customer)){setError(customerNameError(transaction.customer)!);return null}
    try {
      if (repository.saveAndGet) {
        const saved = await repository.saveAndGet(transaction)
        setTransactions(saved.transactions); setError(''); return saved.transaction
      }
      const next = await repository.save(transaction)
      const saved = next.find(item => item.id === transaction.id)
      setTransactions(next); setError('')
      return saved ?? null
    } catch (reason) { setError(`Transaksi gagal disimpan: ${String(reason)}`); return null }
  }
  const saveCustomer = (customer: import('../domain/models').Customer) => Promise.resolve(repository.saveCustomer(customer)).then(next => { setCustomers(next); setError(''); return true }).catch(reason => { setError(`Pelanggan gagal disimpan: ${String(reason)}`); return false })
  const deactivateCustomer = (id: string) => Promise.resolve(repository.deactivateCustomer(id)).then(next => { setCustomers(next); setError(''); return true }).catch(reason => { setError(`Pelanggan gagal dinonaktifkan: ${String(reason)}`); return false })
  const updateSettings = (next: import('../domain/models').AppSettings) => Promise.resolve(settingsRepository.save(next)).then(saved => { setSettings(saved); setError(''); return true }).catch(reason => { setError(`Pengaturan gagal disimpan: ${String(reason)}`); return false })
  const removeDraft = (id: string) => {
    return Promise.resolve(repository.removeDraft(id)).then(next => { setTransactions(next); setError(''); return true }).catch(reason => { setError(`Draft gagal dihapus: ${String(reason)}`); return false })
  }
  const lifecycle = async (operation: () => ReturnType<TransactionRepository['list']>) => {
    try { const next = await operation(); setTransactions(next); setError(''); return true }
    catch (reason) { setError(`Transaksi gagal diperbarui: ${String(reason)}`); return false }
  }
  const moveToTrash = (id: string, reason?: string) => lifecycle(() => repository.moveToTrash(id, reason))
  const restoreFromTrash = (id: string) => lifecycle(() => repository.restoreFromTrash(id))
  const purgeFromTrash = (id: string, confirmation: string) => lifecycle(() => repository.purgeFromTrash(id, confirmation))

  return <DemoContext.Provider value={{ transactions, customers, services: catalog.services, paperSizes: catalog.paperSizes, settings, loading, error, native, reportError: setError, updateCatalog, updateSettings, saveCustomer, deactivateCustomer, reset, save, saveAndGet, removeDraft, moveToTrash, restoreFromTrash, purgeFromTrash }}>{children}</DemoContext.Provider>
}
