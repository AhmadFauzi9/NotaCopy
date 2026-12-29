import {afterEach,describe,expect,it,vi} from 'vitest'
import {GoogleDriveBackup,DriveBackupError} from './googleDriveBackup'
import {DRIVE_SCOPE,type GoogleOAuth,type GoogleTokenResponse} from './googleDriveIdentity'
import {createBrowserBackup,sha256,type BrowserBackupData} from '../domain/browserBackup'
import {demoSettings} from '../domain/defaultSettings'
import {services,paperSizes} from '../repositories/mock/data'
const CLIENT='123-qa.apps.googleusercontent.com',TOKEN='TEST_TOKEN_MEMORY_ONLY'
const json=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}})
const data:BrowserBackupData={transactions:[],customers:[],services,paperSizes,settings:demoSettings,workspace:null}
function harness(options:{cancel?:boolean;scope?:string;popup?:boolean;foreignBackup?:boolean}={}){
 const requests:{url:string;init?:RequestInit}[]=[],ids=new Map<string,string>()
 let folder=false,creates=0,fail=0,lost=false,corrupt=false,trashed=false
 let fileBytes=new Uint8Array(new ArrayBuffer(0)),file:Record<string,unknown>|undefined
 const transport=vi.fn(async(input:RequestInfo|URL,init?:RequestInit)=>{
  const url=new URL(String(input));requests.push({url:url.pathname+url.search,init})
  if(fail){const code=fail;fail=0;return json({},code)}
  if(url.pathname.endsWith('/about'))return json({user:{emailAddress:'qa@example.test',permissionId:'qa-account'}})
  if(url.pathname.endsWith('/generateIds'))return json({ids:['folder-id']})
  if(url.pathname.endsWith('/files/folder-id'))return folder?json({id:'folder-id',name:'NotaCopy QA',mimeType:'application/vnd.google-apps.folder'}):json({},404)
  if(url.pathname.endsWith('/files/file-qa')&&init?.method==='PATCH'){trashed=true;return json({id:'file-qa',trashed:true})}
  if(url.pathname.endsWith('/files/file-qa')&&url.searchParams.get('alt')!=='media')return json({id:'file-qa',mimeType:'application/json',parents:[options.foreignBackup?'other-folder':'folder-id'],appProperties:{notacopy:'browser-qa-v1'},trashed})
  if(url.searchParams.get('alt')==='media')return new Response(corrupt?new Uint8Array([1,2,3]):fileBytes)
  if(url.pathname==='/upload/drive/v3/files')return json(file)
  if(init?.method==='POST'){
   creates++;folder=true
   if(lost){lost=false;throw new TypeError('Connection failed')}
   return json({id:'folder-id'})
  }
  if(url.searchParams.get('q')?.includes('mimeType'))return json({files:folder?[{id:'folder-id'}]:[]})
  return json({files:file&&!trashed?[file]:[]})
 }) as unknown as typeof fetch
 const oauth:GoogleOAuth={initTokenClient:config=>({requestAccessToken:()=>{
  expect(config.scope).toBe(DRIVE_SCOPE);expect(config.include_granted_scopes).toBe(false)
  if(options.popup){config.error_callback({type:'popup_closed'});return}
  const token:GoogleTokenResponse=options.cancel?{error:'access_denied'}:{access_token:TOKEN,scope:options.scope??DRIVE_SCOPE,expires_in:3600}
  config.callback(token)
 }}),revoke:vi.fn((_,callback)=>callback({successful:true}))}
 const client=new GoogleDriveBackup(CLIENT,transport,{read:key=>ids.get(key)??null,write:(key,id)=>{ids.set(key,id)}})
 return{client,requests,ids,oauth,transport,get creates(){return creates},set fail(value:number){fail=value},set lost(value:boolean){lost=value},set folder(value:boolean){folder=value},set corrupt(value:boolean){corrupt=value},async connect(){await client.prepare(oauth);await client.connect()},async payload(){const backup=await createBrowserBackup(data);fileBytes=backup.bytes;const hash=await sha256(backup.bytes);file={id:'file-qa',name:backup.name,size:String(backup.bytes.length),createdTime:new Date().toISOString(),sha256Checksum:hash,appProperties:{notacopy:'browser-qa-v1',sha256:hash}};return backup}}
}
afterEach(()=>vi.restoreAllMocks())
describe('Google Drive backup adapter (API tiruan, bukan akun nyata)',()=>{
 it('hapus hanya memindahkan backup milik aplikasi ke Sampah; file asing ditolak sebelum PATCH',async()=>{
  const h=harness();await h.connect();await h.client.upload(await h.payload());const file=(await h.client.history())[0]!;await h.client.remove(file)
  const patch=h.requests.find(r=>r.init?.method==='PATCH')!;expect(JSON.parse(String(patch.init?.body))).toEqual({trashed:true});expect((await h.client.history())).toEqual([]);expect(h.requests.some(r=>r.init?.method==='DELETE')).toBe(false)
  const foreign=harness({foreignBackup:true});await foreign.connect();await foreign.client.upload(await foreign.payload());await expect(foreign.client.remove((await foreign.client.history())[0]!)).rejects.toThrow(/riwayat/);expect(foreign.requests.some(r=>r.init?.method==='PATCH')).toBe(false)
 })
 it('token hanya dalam closure, status publik hanya akun/masa berlaku dan disconnect revoke',async()=>{
  const h=harness();await h.connect()
  expect(h.client.snapshot()).toMatchObject({status:'connected',account:'qa@example.test'})
  expect(JSON.stringify(h.client.snapshot())).not.toContain(TOKEN)
  expect(h.ids.size).toBe(0)
  expect(await h.client.disconnect()).toBe(true)
  expect(h.client.snapshot()).toEqual({status:'disconnected'})
  await expect(h.client.history()).rejects.toThrow(/Hubungkan/)
  expect(h.oauth.revoke).toHaveBeenCalledOnce()
 })
 it.each([{cancel:true},{popup:true},{scope:'openid'}])('izin ditolak atau popup dibatalkan tidak menghubungkan akun %j',async options=>{
  const h=harness(options);await h.client.prepare(h.oauth)
  await expect(h.client.connect()).rejects.toThrow()
  expect(h.client.snapshot().status).toBe('disconnected');expect(h.requests).toHaveLength(0)
 })
 it('folder dibuat sekali, paralel/refresh/reconnect memakai kembali folder aktual',async()=>{
  const h=harness();await h.connect()
  await Promise.all([h.client.history(),h.client.history()]);await h.client.history()
  expect(h.creates).toBe(1);expect(h.ids.get('qa-account')).toBe('folder-id')
  await h.client.disconnect();await h.connect();await h.client.history()
  expect(h.creates).toBe(1)
 })
 it('folder existing bernama sama dipakai tanpa membuat folder baru',async()=>{
  const h=harness();h.folder=true;await h.connect();await h.client.history()
  expect(h.creates).toBe(0)
 })
 it('create folder respons hilang tidak membuat folder duplikat pada retry',async()=>{
  const h=harness();await h.connect();h.lost=true
  await expect(h.client.history()).rejects.toThrow(/Koneksi/)
  await h.client.history();expect(h.creates).toBe(1)
 })
 it('upload memakai folder dan download kembali sebelum dinyatakan terverifikasi',async()=>{
  const h=harness();await h.connect();const backup=await h.payload(),file=await h.client.upload(backup)
  expect(h.client.isVerified(file)).toBe(true)
  expect(await h.client.download(file)).toEqual(backup.bytes)
  expect(h.requests.filter(r=>r.url.includes('alt=media'))).toHaveLength(2)
  const upload=h.requests.find(r=>r.url.startsWith('/upload/'))!
  expect(await(upload.init!.body as Blob).text()).toContain('"parents":["folder-id"]')
  expect(h.requests.every(r=>r.init?.method!=='DELETE')).toBe(true)
 })
 it('unduhan rusak tidak lolos sebagai backup sukses',async()=>{
  const h=harness();await h.connect();const backup=await h.payload();h.corrupt=true
  await expect(h.client.upload(backup)).rejects.toThrow(/Ukuran/)
  const file=(await h.client.history())[0]!
  expect(h.client.isVerified(file)).toBe(false)
 })
 it('401 membersihkan sesi dan tidak mengulang login otomatis',async()=>{
  const h=harness();await h.connect();h.fail=401
  await expect(h.client.history()).rejects.toThrow(/Sesi Google/)
  expect(h.client.snapshot().status).toBe('expired')
  expect(JSON.stringify(h.client.snapshot())).not.toContain(TOKEN)
 })
 it('token kedaluwarsa tidak dipakai mengakses API',async()=>{
  const h=harness();await h.connect();const count=h.requests.length
  vi.spyOn(Date,'now').mockReturnValue(Date.now()+3600001)
  await expect(h.client.history()).rejects.toThrow(/Sesi Google/)
  expect(h.requests).toHaveLength(count)
 })
 it.each([403,429,500])('error API %s ditampilkan sederhana tanpa raw token/payload',async status=>{
  const h=harness();await h.connect();h.fail=status
  await expect(h.client.history()).rejects.toBeInstanceOf(DriveBackupError)
  expect(h.creates).toBe(0)
 })
 it('network failure tidak diklaim berhasil',async()=>{
  const h=harness();await h.connect()
  vi.mocked(h.transport).mockRejectedValueOnce(new TypeError(TOKEN))
  await expect(h.client.history()).rejects.toThrow(/Koneksi/)
 })
})
