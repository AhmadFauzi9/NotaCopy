import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 const page=await browser.newPage({viewport:{width:399,height:900}})
 await page.goto('http://localhost:5173/backup');await page.locator('.backup-settings').waitFor()
 await page.evaluate(async()=>{
  const f=await import('/scripts/backup-layout-fixture.ts'),host=document.createElement('div');host.className='backup-settings';document.querySelector('.main-area main').replaceChildren(host)
  window.calls=[];window.valid=true;window.waitDownload=false
  const base=f.createAndroidDrivePreview(),adapter={...base,history:async()=>({files:[{id:'a',name:'File-a.notacopy',size:'100',verified:true},{id:'b',name:'File-b.notacopy',size:'200',verified:false}]}),download:async id=>{window.calls.push('download:'+id);if(window.waitDownload)await new Promise(r=>window.releaseDownload=r);return{ticket:'ticket:'+id,verified:window.valid,path:'isolated',bytes:100}},restore:async ticket=>window.calls.push('restore:'+ticket)}
  f.createRoot(host).render(f.createElement(f.NativeDriveBackupPanel,{adapter,preview:true,platform:'Android'}))
 })
 await page.getByRole('button',{name:'Hubungkan Akun Google',exact:true}).click()
 const restore=page.getByRole('button',{name:'Pulihkan backup File-b.notacopy',exact:true})
 const answer=async value=>{await page.waitForFunction(async()=>!!(await import('/scripts/backup-layout-fixture.ts')).currentDialog());await page.evaluate(async value=>{const f=await import('/scripts/backup-layout-fixture.ts');f.resolveDialog(f.currentDialog().id,value)},value)}
 await restore.click();await answer(false);await page.waitForTimeout(100);assert.deepEqual(await page.evaluate(()=>window.calls),[])
 await restore.click();await answer(true);await page.waitForFunction(()=>window.calls.length===2);assert.deepEqual(await page.evaluate(()=>window.calls),['download:b','restore:ticket:b'])
 await page.evaluate(()=>{window.calls=[];window.valid=false});await restore.click();await answer(true);await page.waitForFunction(()=>window.calls.length===1);await page.waitForTimeout(100);assert.deepEqual(await page.evaluate(()=>window.calls),['download:b']);await page.getByText('Cadangan belum lolos pemeriksaan. Pemulihan tidak dijalankan.',{exact:false}).first().waitFor()
 await page.evaluate(()=>{window.calls=[];window.valid=true;window.waitDownload=true});await restore.click();await answer(true);await page.waitForFunction(()=>window.calls.length===1);assert.ok(await restore.isDisabled());assert.ok(await page.getByRole('button',{name:/^Unduh & periksa backup/}).first().isDisabled());await page.evaluate(()=>window.releaseDownload());await page.waitForFunction(()=>window.calls.length===2);assert.deepEqual(await page.evaluate(()=>window.calls),['download:b','restore:ticket:b'])
 console.log('PASS browser adapters: cancel, selected file, verification failure, busy/double-submit guard. Native/Google real NOT VERIFIED.')
}finally{await browser.close()}
