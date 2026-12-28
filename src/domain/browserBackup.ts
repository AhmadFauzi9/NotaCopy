import type {AppSettings,Customer,PaperSize,Service,Transaction} from './models'
import {backupFileName} from './backupFileName'
import {isInvoiceSession,type InvoiceSession} from './invoiceSession'

export const BROWSER_BACKUP_FORMAT='NotaCopy browser QA backup'
export const MAX_BROWSER_BACKUP_BYTES=5*1024*1024
export interface BrowserBackupData {
  transactions:Transaction[]
  customers:Customer[]
  services:Service[]
  paperSizes:PaperSize[]
  settings:AppSettings
  workspace:InvoiceSession|null
}
export interface BrowserBackupManifest {
  format:typeof BROWSER_BACKUP_FORMAT;formatVersion:1;source:'browser-mock';backupType:'manual'
  createdAtUnix:number;dataFile:'browser-data.json';bytes:number;sha256:string
}
export interface BrowserBackup {manifest:BrowserBackupManifest;data:string}
const invalid=()=>new Error('Isi cadangan browser QA tidak valid. File tidak digunakan untuk memulihkan data.')
const record=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value)
function validData(value:unknown):value is BrowserBackupData {
  if(!record(value))return false
  if(!['transactions','customers','services','paperSizes'].every(key=>Array.isArray(value[key])))return false
  const arrays=[value.transactions,value.customers,value.services,value.paperSizes] as unknown[][]
  if(arrays.some(items=>items.length>100000||items.some(item=>!record(item)||typeof item.id!=='string')))return false
  return record(value.settings)&&record(value.settings.businessProfile)&&record(value.settings.preferences)&&record(value.settings.receiptTemplate)
    &&(value.workspace===null||isInvoiceSession(value.workspace))
    &&(value.transactions as unknown[]).every(item=>record(item)&&Array.isArray(item.items)&&Array.isArray(item.payments)&&Number.isSafeInteger(item.discount)&&typeof item.date==='string')
}
export async function sha256(bytes:Uint8Array<ArrayBuffer>):Promise<string> {
  const digest=await crypto.subtle.digest('SHA-256',bytes)
  return Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('')
}
/** Whitelist sumber provider; tidak pernah membaca storage/token/browser profile. */
export async function createBrowserBackup(input:BrowserBackupData,now=new Date()) {
  const payload=structuredClone({transactions:input.transactions,customers:input.customers,services:input.services,paperSizes:input.paperSizes,settings:input.settings,workspace:input.workspace})
  if(!validData(payload))throw invalid()
  const data=JSON.stringify(payload),bytes=new TextEncoder().encode(data)
  const manifest:BrowserBackupManifest={format:BROWSER_BACKUP_FORMAT,formatVersion:1,source:'browser-mock',backupType:'manual',createdAtUnix:Math.floor(now.getTime()/1000),dataFile:'browser-data.json',bytes:bytes.byteLength,sha256:await sha256(bytes)}
  const encoded=new TextEncoder().encode(JSON.stringify({manifest,data} satisfies BrowserBackup))
  if(encoded.byteLength>MAX_BROWSER_BACKUP_BYTES)throw new Error('Cadangan QA terlalu besar. Batas browser QA adalah 5 MB per file.')
  await validateBrowserBackup(encoded)
  return {bytes:encoded,manifest,name:backupFileName('NotaCopy-QA','json',now,crypto.randomUUID())}
}
/** Pemeriksaan checksum/ukuran, bukan autentikasi file atau restore SQLite. */
export async function validateBrowserBackup(bytes:Uint8Array<ArrayBuffer>) {
  if(!bytes.byteLength||bytes.byteLength>MAX_BROWSER_BACKUP_BYTES)throw invalid()
  let envelope:unknown
  try{envelope=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw invalid()}
  if(!record(envelope)||!record(envelope.manifest)||typeof envelope.data!=='string')throw invalid()
  const m=envelope.manifest
  if(m.format!==BROWSER_BACKUP_FORMAT||m.formatVersion!==1||m.source!=='browser-mock'||m.backupType!=='manual'||m.dataFile!=='browser-data.json'||!Number.isSafeInteger(m.createdAtUnix)||Number(m.createdAtUnix)<=0||typeof m.sha256!=='string'||! /^[a-f0-9]{64}$/.test(m.sha256))throw invalid()
  const dataBytes=new TextEncoder().encode(envelope.data)
  if(m.bytes!==dataBytes.byteLength||m.sha256!==await sha256(dataBytes))throw new Error('Pemeriksaan integritas gagal: ukuran atau checksum cadangan tidak cocok. File tidak diunduh.')
  let data:unknown
  try{data=JSON.parse(envelope.data)}catch{throw invalid()}
  if(!validData(data))throw invalid()
  return{manifest:m as unknown as BrowserBackupManifest,data}
}
