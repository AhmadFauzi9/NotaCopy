import { demoSettings } from '../../domain/defaultSettings'
import type { AppSettings } from '../../domain/models'
import type { SettingsRepository } from '../SettingsRepository'

export class MockSettingsRepository implements SettingsRepository {
  private settings = structuredClone(demoSettings)
  load() { return structuredClone(this.settings) }
  save(settings: AppSettings) { this.settings = structuredClone(settings); return this.load() }
}
