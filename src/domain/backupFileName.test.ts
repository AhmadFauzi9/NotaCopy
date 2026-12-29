import {describe,expect,it} from 'vitest'
import {backupDateTime,backupFileName} from './backupFileName'
describe('Nama backup',()=>{
 it('hanya memakai NotaCopy dan datetime termasuk milidetik tanpa kata atau nomor acak',()=>{
  const date=new Date(2026,11,28,8,9,2)
  expect(backupDateTime(date)).toBe('2026-12-28_08-09-02-000')
  const name=backupFileName('NotaCopy-QA','notacopy',date,'unik')
  expect(name).toBe('NotaCopy_2026-12-28_08-09-02-000.notacopy')
  expect(name).not.toMatch(/QA|unik|[+]0700/)
  expect(name).not.toMatch(/[<>:"/\\|?*]/)
  expect(()=>backupDateTime(new Date(NaN))).toThrow('Waktu backup tidak valid.')
 })
})
