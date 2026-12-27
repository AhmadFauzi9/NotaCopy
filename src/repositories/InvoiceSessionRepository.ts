import { invoke, isTauri } from '@tauri-apps/api/core'
import { isInvoiceSession, type InvoiceSession } from '../domain/invoiceSession'

export interface InvoiceSessionRepository {
  load(): Promise<unknown>
  save(session: InvoiceSession | null): Promise<void>
}

class NativeInvoiceSessionRepository implements InvoiceSessionRepository {
  load() { return invoke<unknown>('load_invoice_session') }
  save(session: InvoiceSession | null) { return invoke<void>('save_invoice_session', { session }) }
}
class MockInvoiceSessionRepository implements InvoiceSessionRepository {
  private value: InvoiceSession | null = null
  async load() { return structuredClone(this.value) }
  async save(session: InvoiceSession | null) { this.value = structuredClone(session) }
}

export class InvoiceSessionStore {
  current: InvoiceSession | null = null
  private queue: Promise<void> = Promise.resolve()
  private repository: InvoiceSessionRepository
  constructor(repository: InvoiceSessionRepository) { this.repository = repository }
  async load() {
    const value = await this.repository.load()
    if (value !== null && !isInvoiceSession(value)) throw new Error('Sesi nota tidak dapat dibaca. Data transaksi tersimpan tetap aman.')
    this.current = value as InvoiceSession | null
  }
  stage(session: InvoiceSession | null) {
    this.current = structuredClone(session)
    const snapshot = structuredClone(session)
    const operation = this.queue.catch(() => {}).then(() => this.repository.save(snapshot))
    this.queue = operation
    return operation
  }
  flush() { return this.queue }
  clear() { return this.stage(null) }
  forget() { this.current = null }
}

export const invoiceSessionStore = new InvoiceSessionStore(isTauri() ? new NativeInvoiceSessionRepository() : new MockInvoiceSessionRepository())
