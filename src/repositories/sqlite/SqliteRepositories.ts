import {createInitialCatalog} from '../../domain/initialCatalog'
import {registerDefaultGoods} from '../../domain/defaultGoods'
import type {AddPaymentRequest,CancelPaymentRequest} from '../../domain/transactionPolicy'
import { completePaperSizes } from '../../domain/paperSizes'
import { invoke } from '@tauri-apps/api/core'
import type { Customer, Transaction } from '../../domain/models'
import type { TransactionRepository } from '../TransactionRepository'
import type { CatalogData, CatalogRepository } from '../CatalogRepository'
import type { SettingsRepository } from '../SettingsRepository'
import type { AppSettings } from '../../domain/models'
import { defaultSettings } from '../../domain/defaultSettings'
import { MockTransactionRepository } from '../mock/MockTransactionRepository'
import { MockCatalogRepository } from '../mock/MockCatalogRepository'
import { MockSettingsRepository } from '../mock/MockSettingsRepository'

export class SqliteTransactionRepository implements TransactionRepository {
  async addPayment(request:AddPaymentRequest){await invoke('add_transaction_payment',{request});return this.list()}
  async cancelPayment(request:CancelPaymentRequest){await invoke('cancel_transaction_payment',{request});return this.list()}
  async list() { return invoke<Transaction[]>('load_transactions') }
  async saveAndGet(transaction: Transaction) {
    const id = await invoke<string>('save_transaction', { transaction })
    const transactions = await this.list()
    const saved = transactions.find(item => item.id === id)
    if (!saved) throw new Error('Nota tersimpan, tetapi tidak ditemukan saat dimuat ulang.')
    return { transaction: saved, transactions }
  }
  async save(transaction: Transaction) { return (await this.saveAndGet(transaction)).transactions }
  async removeDraft(id: string) { await invoke('delete_draft', { id }); return this.list() }
  async moveToTrash(id: string, reason?: string) { await invoke('move_transaction_to_trash', { id, reason: reason ?? null }); return this.list() }
  async restoreFromTrash(id: string) { await invoke('restore_transaction_from_trash', { id }); return this.list() }
  async purgeFromTrash(id: string, confirmation: string) { await invoke('purge_transaction_from_trash', { id, confirmation }); return this.list() }
  async customers() { return invoke<Customer[]>('load_customers') }
  async saveCustomer(customer: Customer) { return invoke<Customer[]>('save_customer', { customer }) }
  async deactivateCustomer(id: string) { return invoke<Customer[]>('deactivate_customer', { id }) }
  reset() { return Promise.reject(new Error('Reset data hanya tersedia pada repository demo.')) }
}

export class SqliteCatalogRepository implements CatalogRepository {
  async list() { const catalog=await invoke<CatalogData | null>('load_catalog') ?? createInitialCatalog(); return registerDefaultGoods({ ...catalog, paperSizes: completePaperSizes(catalog.paperSizes) }) }
  async save(data: CatalogData) { await invoke('save_catalog', { catalog: data }); return structuredClone(data) }
  reset() { return Promise.reject(new Error('Reset katalog hanya tersedia pada repository demo.')) }
}

export class SqliteSettingsRepository implements SettingsRepository {
  async load() {
    const stored = await invoke<Partial<AppSettings>>('load_settings')
    return { ...defaultSettings, ...stored, businessProfile: { ...defaultSettings.businessProfile, ...stored.businessProfile }, preferences: { ...defaultSettings.preferences, ...stored.preferences }, receiptTemplate: { ...defaultSettings.receiptTemplate, ...stored.receiptTemplate, margins: { ...defaultSettings.receiptTemplate.margins, ...stored.receiptTemplate?.margins } } }
  }
  async save(settings: AppSettings) { await invoke('save_settings', { settings }); return structuredClone(settings) }
}

export function createRepositories(isNative: boolean): { transactions: TransactionRepository; catalog: CatalogRepository; settings: SettingsRepository } {
  if (isNative) return { transactions: new SqliteTransactionRepository(), catalog: new SqliteCatalogRepository(), settings: new SqliteSettingsRepository() }
  const settings=new MockSettingsRepository()
  return { transactions: new MockTransactionRepository(()=>settings.load().preferences), catalog: new MockCatalogRepository(), settings }
}

