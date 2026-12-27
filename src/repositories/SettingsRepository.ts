import type { AppSettings } from '../domain/models'
export interface SettingsRepository { load(): AppSettings | Promise<AppSettings>; save(settings: AppSettings): AppSettings | Promise<AppSettings> }
