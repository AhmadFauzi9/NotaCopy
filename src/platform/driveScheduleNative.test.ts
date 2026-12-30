import {beforeEach,describe,expect,it,vi} from 'vitest'
import {invoke} from '@tauri-apps/api/core'
import {driveSchedule,type DriveScheduleConfig} from './driveSchedule'
vi.mock('@tauri-apps/api/core',()=>({invoke:vi.fn()}))
describe('kontrak scheduler OS melalui adapter native',()=>{
 beforeEach(()=>vi.mocked(invoke).mockReset())
 it('menyimpan persetujuan background dengan jadwal existing melalui satu command',async()=>{
  const config:DriveScheduleConfig={enabled:true,background:true,frequency:'weekly',weekday:2,time:'21:00'}
  vi.mocked(invoke).mockResolvedValue({config,status:'waiting'})
  await driveSchedule.save(config)
  expect(invoke).toHaveBeenCalledExactlyOnceWith('native_drive',{action:'scheduleSave',config})
 })
 it('meregistrasi ulang melalui native tanpa data token atau path dari UI',async()=>{
  vi.mocked(invoke).mockResolvedValue({status:'disabled'})
  await driveSchedule.reconcile?.()
  expect(invoke).toHaveBeenCalledExactlyOnceWith('native_drive',{action:'backgroundReconcile'})
 })
 it('penonaktifan menggunakan jadwal yang sama dan tidak membuat pembayaran atau backup baru',async()=>{
  const config:DriveScheduleConfig={enabled:false,background:false,frequency:'daily',weekday:0,time:'21:00'}
  vi.mocked(invoke).mockResolvedValue({config,status:'disabled'})
  await driveSchedule.save(config)
  expect(invoke).toHaveBeenCalledExactlyOnceWith('native_drive',{action:'scheduleSave',config})
 })
})
