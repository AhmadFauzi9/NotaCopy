import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
const platform=process.env.NOTACOPY_PLATFORM||'windows',folder='docs/testing/workflow-v21'
const adb=path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),pkg='id.notacopy.app.goal04qa'
let browser,page
const invoke=(name,args)=>page.evaluate(({name,args})=>window.__TAURI_INTERNALS__.invoke(name,args),{name,args})
async function connect(){const deadline=Date.now()+20000;while(!browser){try{browser=await chromium.connectOverCDP(platform==='android'?'http://127.0.0.1:9244':'http://127.0.0.1:9345')}catch(e){if(Date.now()>deadline)throw e;await new Promise(r=>setTimeout(r,250))}}page=browser.contexts()[0].pages()[0];await page.waitForFunction(()=>!!window.__TAURI_INTERNALS__);assert.match(await invoke('plugin:path|resolve_directory',{directory:13}),/id\.notacopy\.(app\.goal04qa|lifecycleqa)(?:[\\/]|$)/)}
try{
 await connect();assert.equal(await invoke('load_invoice_session'),null,'Jangan menimpa sesi pengguna')
 await page.reload();await page.locator('.page-heading h1').first().waitFor()
 const before={transactions:await invoke('load_transactions'),catalog:await invoke('load_catalog'),settings:await invoke('load_settings')}
 const click=l=>l.evaluate(e=>e.click())
 await page.evaluate(()=>{if(location.pathname!=='/buat-nota'){history.pushState(null,'','/buat-nota');dispatchEvent(new PopStateEvent('popstate'))}});await click(page.getByRole('button',{name:'Smart Input',exact:true}))
 const send=async text=>{await page.getByRole('textbox',{name:'Pesan transaksi',exact:true}).fill(text);await click(page.getByRole('button',{name:'Kirim',exact:true}))}
 const follow=page.getByLabel('Lengkapi lewat percakapan',{exact:true})
 await send('Pembungkus QA 2 buah');await follow.getByText(/Berapa harga per buah/).waitFor();await send('6000');await click(follow.getByRole('button',{name:'Gunakan sekali saja',exact:true}));await page.waitForFunction(()=>document.querySelectorAll('.invoice-item').length===1,undefined,{polling:100})
 await send(before.catalog.services.find(s=>s.active).code)
 await follow.waitFor()
 await page.waitForFunction(async()=>{const s=await window.__TAURI_INTERNALS__.invoke('load_invoice_session');return s?.items?.[0]?.customService&&s.smartInput?.entries?.some(e=>e.form?.state==='pending')},undefined,{polling:100})
 const session=await invoke('load_invoice_session')
 await browser.close();browser=undefined
 if(platform==='android'){
  execFileSync(adb,['shell','am','force-stop',pkg],{windowsHide:true});execFileSync(adb,['shell','am','start','-W','-n',pkg+'/id.notacopy.app.MainActivity'],{windowsHide:true});const pid=execFileSync(adb,['shell','pidof',pkg],{encoding:'utf8',windowsHide:true}).trim();execFileSync(adb,['forward','tcp:9244','localabstract:webview_devtools_remote_'+pid],{windowsHide:true})
 }else{
  execFileSync('powershell.exe',['-NoProfile','-Command',`$qaExe=(Get-Content -LiteralPath 'docs/testing/smart-input/windows-exe.txt' -Raw).Trim(); $qaPid=[int](Get-Content -LiteralPath 'docs/testing/smart-input/windows-pid.txt' -Raw); $root=(Resolve-Path 'src-tauri/target/lifecycle-qa').Path; $process=Get-Process -Id $qaPid; if($process.Path -ne $qaExe -or -not $qaExe.StartsWith($root+[IO.Path]::DirectorySeparatorChar)){throw 'Bukan process QA'}; Stop-Process -Id $qaPid; $process.WaitForExit(); $env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS='--remote-debugging-port=9345 --remote-debugging-address=127.0.0.1'; $next=Start-Process -FilePath $qaExe -WindowStyle Hidden -PassThru; Set-Content -LiteralPath 'docs/testing/smart-input/windows-pid.txt' $next.Id`],{windowsHide:true})
 }
 await connect()
 assert.deepEqual(await invoke('load_invoice_session'),session)
 await page.evaluate(()=>{if(location.pathname!=='/buat-nota'){history.pushState(null,'','/buat-nota');dispatchEvent(new PopStateEvent('popstate'))}})
 await page.locator('.invoice-item').first().waitFor({state:'attached'});await page.getByLabel('Lengkapi lewat percakapan',{exact:true}).waitFor()
 assert.match(await page.locator('.invoice-item').first().innerText(),/12\.000/)
 await click(page.getByRole('link',{name:'Transaksi',exact:true}).first());await click(page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true}).getByRole('button',{name:'Buang perubahan',exact:true}));await page.waitForURL('**/transaksi')
 await page.waitForFunction(async()=>(await window.__TAURI_INTERNALS__.invoke('load_invoice_session'))===null,undefined,{polling:100})
 assert.deepEqual({transactions:await invoke('load_transactions'),catalog:await invoke('load_catalog'),settings:await invoke('load_settings')},before)
 await fs.writeFile(`${folder}/${platform}-restart-result.json`,JSON.stringify({customOnceRecovered:true,actualPrice:6000,quantity:2,total:12000,pendingConversationRecovered:true,sessionExact:true,transactionsCatalogSettingsUnchanged:true,native:true,physicalTouch:false},null,2))
 console.log('PASS '+platform+' restart: custom item and pending conversation recovered exactly')
}finally{if(browser)await browser.close()}
