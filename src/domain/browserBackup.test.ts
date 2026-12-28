import {describe,expect,it} from 'vitest'
import {createBrowserBackup,sha256,validateBrowserBackup,MAX_BROWSER_BACKUP_BYTES,type BrowserBackupData} from './browserBackup'
import {MockTransactionRepository} from '../repositories/mock/MockTransactionRepository'
import {services,paperSizes} from '../repositories/mock/data'
import {demoSettings} from './defaultSettings'
const fixture=():BrowserBackupData=>({transactions:new MockTransactionRepository().list(),customers:[],services:structuredClone(services),paperSizes:structuredClone(paperSizes),settings:structuredClone(demoSettings),workspace:null})
describe('Snapshot browser QA',()=>{
 it('roundtrip manifest, checksum dan metadata aktual tanpa mengubah sumber',async()=>{
  const data=fixture(),before=structuredClone(data),backup=await createBrowserBackup(data,new Date('2026-12-28T01:00:00Z'))
  const verified=await validateBrowserBackup(backup.bytes)
  expect(verified.data).toEqual(before);expect(data).toEqual(before)
  expect(verified.manifest).toMatchObject({source:'browser-mock',formatVersion:1,createdAtUnix:1798419600,backupType:'manual'})
  expect(verified.manifest.sha256).toHaveLength(64)
 })
 it('hanya mengambil data provider, bukan property token luar',async()=>{
  const backup=await createBrowserBackup({...fixture(),accessToken:'MUST-NOT-EXPORT'} as BrowserBackupData)
  expect(new TextDecoder().decode(backup.bytes)).not.toContain('MUST-NOT-EXPORT')
 })
 it('menolak data berubah atau ukuran manifest tidak cocok',async()=>{
  const file=await createBrowserBackup(fixture()),envelope=JSON.parse(new TextDecoder().decode(file.bytes))
  envelope.data=envelope.data.replace('Salinan Kita','TAMPERED')
  await expect(validateBrowserBackup(new TextEncoder().encode(JSON.stringify(envelope)))).rejects.toThrow(/integritas/)
  const original=JSON.parse(new TextDecoder().decode(file.bytes));original.manifest.bytes++
  await expect(validateBrowserBackup(new TextEncoder().encode(JSON.stringify(original)))).rejects.toThrow(/integritas/)
 })
 it.each(['{}','SQLite format 3','{"manifest":{"format":"NotaCopy local backup"},"data":"{}"}'])('tidak menerima native/format asing %s',async text=>{
  await expect(validateBrowserBackup(new TextEncoder().encode(text))).rejects.toThrow(/tidak valid/)
 })
 it('menolak payload tidak lengkap meskipun checksum sesuai',async()=>{
  const data='{}',bytes=new TextEncoder().encode(data),file=await createBrowserBackup(fixture())
  const envelope={manifest:{...file.manifest,bytes:bytes.length,sha256:await sha256(bytes)},data}
  await expect(validateBrowserBackup(new TextEncoder().encode(JSON.stringify(envelope)))).rejects.toThrow(/tidak valid/)
 })
 it('membatasi ukuran file dan tidak mengakses cadangan lokal/native',async()=>{
  await expect(validateBrowserBackup(new Uint8Array(MAX_BROWSER_BACKUP_BYTES+1))).rejects.toThrow()
  const data=fixture();data.settings.businessProfile.logoDataUrl='x'.repeat(MAX_BROWSER_BACKUP_BYTES)
  await expect(createBrowserBackup(data)).rejects.toThrow(/terlalu besar/)
 })
})
