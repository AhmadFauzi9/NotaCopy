// Browser-only component QA: IPC fixtures, never Google or native business data.
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const directory='docs/testing/native-drive-windows'
await fs.mkdir(directory,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 for(const width of [399,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1050}}),errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto('http://localhost:5173/pengaturan?bagian=backup')
  await page.evaluate(async()=>{
   window.__nativeCalls=[];window.__nativeFailure=false
   window.__TAURI_INTERNALS__={invoke:async(command,args)=>{
    if(command!=='native_drive')throw new Error('Unexpected IPC '+command)
    window.__nativeCalls.push(args)
    if(args.action==='status')return{configured:true,connected:false}
    if(args.action==='connect')return{configured:true,connected:true,email:'qa@example.test'}
    if(args.action==='history')return{files:[{id:'qa-file',name:'NotaCopy-QA-fixture.notacopy',size:'12288',createdTime:'2026-12-28T08:00:00Z',verified:true}]}
    if(args.action==='upload'||args.action==='download'){
      if(window.__nativeFailure)throw 'Tidak dapat terhubung ke Google. Periksa internet lalu coba lagi.'
      return{ticket:'qa-ticket',path:'C:/QA/NotaCopy-test.notacopy',bytes:12288,verified:true}
    }
    if(args.action==='disconnect')return{connected:false}
    throw new Error('Unexpected action '+args.action)
   }}
   const reactModule=await import('/node_modules/.vite/deps/react.js'),React=reactModule.default??reactModule,DOM=await import('/node_modules/.vite/deps/react-dom_client.js')
   const {NativeDriveBackupPanel}=await import('/src/features/settings/NativeDriveBackupPanel.tsx')
   const {AppDialogHost}=await import('/src/components/ui/AppDialogHost.tsx')
   const {FeedbackHost}=await import('/src/components/ui/FeedbackHost.tsx')
   document.getElementById('root').style.display='none'
   const root=document.createElement('div');root.style.cssText='padding:16px;max-width:100%;box-sizing:border-box';document.body.append(root)
   ;(DOM.default??DOM).createRoot(root).render(React.createElement(React.Fragment,null,React.createElement(NativeDriveBackupPanel),React.createElement(AppDialogHost),React.createElement(FeedbackHost)))
  })
  await page.getByRole('button',{name:'Hubungkan Akun Google',exact:true}).click()
  await page.getByText('qa@example.test',{exact:false}).waitFor()
  await page.getByRole('button',{name:'Backup Sekarang',exact:true}).click()
  await page.locator('.app-feedback-success:visible').filter({hasText:'Backup berhasil diunggah dan diperiksa'}).waitFor()
  await page.getByRole('button',{name:'Unduh & periksa'}).click()
  await page.locator('.native-drive-panel').getByText(/Unduhan valid/).waitFor()
  await page.screenshot({path:`${directory}/web-${width}-ready.png`})
  await page.getByRole('button',{name:'Pulihkan backup ini'}).click()
  await page.getByRole('alertdialog').getByText('Pulihkan data Windows QA?').waitFor()
  await page.screenshot({path:`${directory}/web-${width}-confirmation.png`})
  await page.getByRole('alertdialog').getByRole('button',{name:'Batal',exact:true}).click()
  assert.equal(await page.evaluate(()=>window.__nativeCalls.some(call=>call.action==='restore')),false)
  await page.evaluate(()=>window.__nativeFailure=true)
  await page.getByRole('button',{name:'Backup Sekarang',exact:true}).click()
  await page.locator('.app-feedback-error:visible').filter({hasText:'Periksa internet'}).waitFor()
  assert.equal(await page.locator('.app-feedback-success:visible').count(),0)
  await page.screenshot({path:`${directory}/web-${width}.png`})
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
  assert.deepEqual(errors,[])
  console.log(`PASS browser component ${width}: connect/upload/download fixtures, restore cancel, network error, containment`)
  await page.close()
 }
}finally{await browser.close()}
