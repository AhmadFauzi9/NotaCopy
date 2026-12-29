import { demoSettings } from '../../domain/defaultSettings'
import type { AppSettings } from '../../domain/models'
import type { SettingsRepository } from '../SettingsRepository'

export class MockSettingsRepository implements SettingsRepository {
  private settings = structuredClone(demoSettings)
  load() {
    // Preferensi format web bertahan saat reload; data transaksi demo tetap terpisah.
    try {
      const theme=localStorage.getItem('notacopy-demo-theme-v1')
      if(theme==='Terang'||theme==='Gelap')this.settings.preferences.appearance=theme
      const unit=localStorage.getItem('notacopy-demo-paper-unit-v1')
      if(unit==='mm'||unit==='cm')this.settings.preferences.paperDimensionUnit=unit
    } catch { /* Storage browser tidak tersedia: gunakan preferensi dalam sesi. */ }
    return structuredClone(this.settings)
  }
  save(settings: AppSettings) {
    localStorage.setItem('notacopy-demo-theme-v1',settings.preferences.appearance)
    localStorage.setItem('notacopy-demo-paper-unit-v1',settings.preferences.paperDimensionUnit??'mm')
    this.settings = structuredClone(settings)
    return this.load()
  }
}
