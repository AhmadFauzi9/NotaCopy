import {describe,expect,it} from 'vitest'
import {backupDateTime,backupFileName} from './backupFileName'
describe('Nama backup',()=>{
 it('memuat tanggal jam lokal dan zona waktu serta ID unik tanpa karakter terlarang Windows',()=>{
  const date=new Date(2026,11,28,8,9,2)
  expect(backupDateTime(date)).toMatch(/^2026-12-28_08-09-02[+-]\d{4}$/)
  const name=backupFileName('NotaCopy-QA','notacopy',date,'unik')
  expect(name).toMatch(/^NotaCopy-QA-2026-12-28_08-09-02[+-]\d{4}-unik\.notacopy$/)
  expect(name).not.toMatch(/[<>:"/\\|?*]/)
  expect(()=>backupDateTime(new Date(NaN))).toThrow('Waktu backup tidak valid.')
 })
})
