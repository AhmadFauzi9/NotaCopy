import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright'
const base=process.env.NOTACOPY_URL??'http://localhost:5173',folder='docs/testing/google-drive-browser-qa'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 for(const width of[399,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1100},acceptDownloads:true})
  const files=[],errors=[];let folderCreated=false,folderCreates=0,failStatus=0,corrupt=false,networkFailure=false
  page.on('pageerror',error=>errors.push(error.message))
  await page.route('https://accounts.google.com/gsi/client',route=>route.fulfill({contentType:'application/javascript',body:`window.google={accounts:{oauth2:{initTokenClient(config){window.__oauthScope=config.scope;return{requestAccessToken(){if(window.__oauthMode==='cancel')config.error_callback({type:'popup_closed'});else if(window.__oauthMode==='blocked')config.error_callback({type:'popup_failed_to_open'});else config.callback({access_token:'qa-browser-token-only',expires_in:3600,scope:'https://www.googleapis.com/auth/drive.file'})}}},revoke(token,callback){window.__revoked=true;callback({successful:true})}}}};`}))
  await page.route('https://www.googleapis.com/**',async route=>{
   const request=route.request(),url=new URL(request.url())
   assert.notEqual(request.method(),'DELETE')
   if(networkFailure){networkFailure=false;await route.abort('internetdisconnected');return}
   if(failStatus){const status=failStatus;failStatus=0;await route.fulfill({status,json:{error:{message:'not displayed'}}});return}
   if(url.pathname.endsWith('/about')){await route.fulfill({json:{user:{permissionId:'test-account',emailAddress:'qa@example.test'}}});return}
   if(url.pathname.endsWith('/generateIds')){await route.fulfill({json:{ids:['folder-test']}});return}
   if(url.searchParams.get('alt')==='media'){
    const file=files.find(f=>url.pathname.endsWith('/'+f.id));assert.ok(file)
    await route.fulfill({contentType:'application/json',body:corrupt?Buffer.from('broken'):file.bytes});return
   }
   if(url.pathname==='/upload/drive/v3/files'){
    const type=request.headers()['content-type'],boundary=type.match(/boundary=([^;]+)/)[1]
    const parts=request.postDataBuffer().toString('utf8').split('--'+boundary)
    const metadata=JSON.parse(parts[1].slice(parts[1].indexOf('\r\n\r\n')+4).trim())
    const data=parts[2].slice(parts[2].indexOf('\r\n\r\n')+4,-2),bytes=Buffer.from(data,'utf8')
    assert.deepEqual(metadata.parents,['folder-test'])
    const sha256Checksum=createHash('sha256').update(bytes).digest('hex');assert.equal(metadata.appProperties.sha256,sha256Checksum)
    const file={id:'backup-'+(files.length+1),name:metadata.name,appProperties:metadata.appProperties,size:String(bytes.length),createdTime:new Date().toISOString(),sha256Checksum,bytes};files.push(file)
    const {bytes:_,...publicFile}=file;await route.fulfill({json:publicFile});return
   }
   if(request.method()==='POST'){
    assert.equal(url.pathname,'/drive/v3/files');const body=request.postDataJSON()
    assert.equal(body.name,'NotaCopy QA');assert.equal(body.id,'folder-test')
    folderCreated=true;folderCreates++;await route.fulfill({json:{id:'folder-test'}});return
   }
   const query=url.searchParams.get('q')??''
   const result=query.includes('mimeType')?(folderCreated?[{id:'folder-test',name:'NotaCopy QA'}]:[]):files.map(file=>{const copy={...file};delete copy.bytes;return copy})
   await route.fulfill({json:{files:result}})
  })
  await page.goto(base+'/pengaturan?bagian=backup')
  await page.getByRole('heading',{name:'Google Drive Backup · Browser QA',exact:true}).waitFor()
  const panel=page.locator('.google-drive-qa')
  const connect=page.getByRole('button',{name:'Hubungkan Akun Google',exact:true})
  await page.evaluate(()=>window.__oauthMode='cancel');await connect.click()
  await panel.getByText('Login Google dibatalkan.',{exact:true}).waitFor()
  await page.evaluate(()=>window.__oauthMode='blocked');await connect.click()
  await panel.getByText(/Jendela login diblokir browser/).waitFor()
  await page.evaluate(()=>window.__oauthMode='success');await connect.click()
  await panel.getByText('qa@example.test',{exact:true}).waitFor()
  await panel.getByText('Belum ada cadangan browser QA pada folder ini.',{exact:true}).waitFor()
  assert.equal(await page.evaluate(()=>window.__oauthScope),'https://www.googleapis.com/auth/drive.file')
  await page.getByRole('button',{name:'Backup Sekarang',exact:true}).click()
  await panel.getByText(/Backup berhasil diunggah dan diunduh kembali/).waitFor()
  assert.equal(folderCreates,1);assert.equal(files.length,1)
  assert.match(files[0].name,/^NotaCopy_\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}-\d{3}\.json$/)
  await page.locator('.app-feedback-success').filter({hasText:'Backup berhasil'}).waitFor()
  await panel.getByText('Terverifikasi: ukuran dan checksum cocok',{exact:true}).waitFor()
  for(const minutes of [2,5]){
   await page.clock.setFixedTime(new Date(Date.now()+minutes*60_000))
   const downloaded=page.waitForEvent('download')
   await page.getByRole('button',{name:'Unduh & periksa',exact:true}).click()
   const download=await downloaded
   assert.equal(download.suggestedFilename(),files[0].name,'Nama asli harus tetap sama meskipun waktu unduh berbeda')
   const path=`${folder}/download-${width}.json`;await download.saveAs(path)
   assert.deepEqual(await fs.readFile(path),files[0].bytes)
  }
  await page.clock.setFixedTime(new Date())
  const counts=await page.evaluate(async text=>{const {validateBrowserBackup}=await import('/src/domain/browserBackup.ts');const {data}=await validateBrowserBackup(new TextEncoder().encode(text));return{transactions:data.transactions.length,services:data.services.length}},files[0].bytes.toString())
  assert.ok(counts.transactions>0&&counts.services>0)
  corrupt=true;await page.getByRole('button',{name:'Unduh & periksa',exact:true}).click()
  await panel.getByText(/Ukuran file unduhan tidak cocok|Ukuran unduhan melebihi/).waitFor();corrupt=false
  failStatus=403;await page.getByRole('button',{name:'Muat ulang riwayat',exact:true}).click()
  await panel.getByText(/Google Drive menolak akses/).waitFor()
  networkFailure=true;await page.getByRole('button',{name:'Muat ulang riwayat',exact:true}).click()
  await panel.getByText(/Koneksi ke Google Drive terputus/).waitFor()
  await page.getByRole('button',{name:'Muat ulang riwayat',exact:true}).click()
  await page.getByRole('button',{name:'Backup Sekarang',exact:true}).click()
  await panel.getByText(/Backup berhasil diunggah dan diunduh kembali/).waitFor()
  assert.equal(folderCreates,1);assert.equal(files.length,2)
  await page.locator('.google-drive-qa').screenshot({path:`${folder}/mock-panel-${width}.png`})
  failStatus=401;await page.getByRole('button',{name:'Muat ulang riwayat',exact:true}).click()
  await panel.getByText('Sesi Google berakhir',{exact:true}).waitFor()
  await connect.click();await panel.getByText('qa@example.test',{exact:true}).waitFor()
  await page.getByRole('button',{name:'Putuskan Akun',exact:true}).click()
  await panel.getByText('Belum terhubung',{exact:true}).waitFor()
  assert.equal(await page.evaluate(()=>window.__revoked),true)
  const persisted=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage}}))
  assert.doesNotMatch(persisted,/qa-browser-token-only|access_token|Authorization|Bearer/)
  assert.deepEqual(errors,[])
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await page.close()
 }
}finally{await browser.close()}
console.log('PASS MOCK ONLY OAuth cancel/popup/scope/connect/disconnect, folder reuse, upload-readback/history/download integrity/corruption/403/401/network/token storage, 399/768/1440. Akun Google nyata BELUM DIUJI.')
