import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
const native=!!process.env.NOTACOPY_CDP,platform=native?process.env.NOTACOPY_PLATFORM||'native':'browser'
const browser=native?await chromium.connectOverCDP(process.env.NOTACOPY_CDP):await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 const page=native?browser.contexts()[0].pages()[0]:await browser.newPage({viewport:{width:1366,height:950}})
 const invoke=(name)=>page.evaluate(name=>window.__TAURI_INTERNALS__.invoke(name),name)
 let before
 if(native){assert.match(await page.evaluate(()=>window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory',{directory:13})),/id\.notacopy\.(app\.goal04qa|lifecycleqa)(?:[\\/]|$)/);assert.equal(await invoke('load_invoice_session'),null);before=await invoke('load_transactions')}
 page.on('dialog',d=>d.accept())
 const click=async locator=>locator.evaluate(e=>e.click())
 if(native)await page.evaluate(()=>{history.pushState(null,'','/kalkulator');dispatchEvent(new PopStateEvent('popstate'))});else await page.goto((process.env.NOTACOPY_URL||'http://127.0.0.1:5233')+'/kalkulator')
 await page.getByLabel('Ukuran kertas',{exact:true}).selectOption('F4')
 await page.getByLabel('Jumlah halaman',{exact:true}).fill('7');await page.getByLabel('Jumlah rangkap',{exact:true}).fill('3');await click(page.getByRole('radio',{name:'Bolak-balik',exact:true}))
 await click(page.getByText('Harga, diskon dan pengaturan lanjutan',{exact:true}));await click(page.getByRole('switch',{name:'Override tarif manual',exact:true}));await page.getByLabel('Tarif manual satu sisi',{exact:true}).fill('777');await page.getByLabel('Tarif manual dua sisi',{exact:true}).fill('888');await page.getByLabel('Nilai diskon',{exact:true}).fill('100')
 assert.equal(await page.locator('.calc-side-detail').count(),2)
 assert.match(await page.locator('.calc-side-detail').first().innerText(),/3 lembar.*777.*2\.331/)
 assert.match(await page.locator('.calc-side-detail').last().innerText(),/9 lembar.*888.*7\.992/)
 const expected=await page.locator('.calc-total strong').innerText();assert.equal(Number(expected.replace(/\D/g,'')),10223)
 await fs.mkdir('docs/testing/workflow-v2',{recursive:true})
 if(platform==='android'){await page.locator('.calc-result').scrollIntoViewIfNeeded();await fs.writeFile('docs/testing/workflow-v2/calculator-android.png',execFileSync(path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe'),['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}))}else await page.screenshot({path:`docs/testing/workflow-v2/calculator-${platform}.png`,fullPage:true})
 await click(page.getByRole('button',{name:'Buat Nota dari hasil ini',exact:true}));await page.locator('.invoice-item').waitFor();await click(page.getByRole('button',{name:'Ubah item 1',exact:true}))
 assert.equal(await page.getByLabel('Halaman item 1',{exact:true}).inputValue(),'7');assert.equal(await page.getByLabel('Rangkap item 1',{exact:true}).inputValue(),'3')
 assert.equal(await page.locator('.invoice-item-editor select').nth(1).inputValue(),'F4')
 await click(page.locator('.invoice-item-editor').getByRole('button',{name:'Ubah Harga',exact:true}));assert.equal(await page.getByLabel('Tarif manual satu sisi item 1',{exact:true}).inputValue(),'777');assert.equal(await page.getByLabel('Tarif manual dua sisi item 1',{exact:true}).inputValue(),'888')
 assert.equal(Number((await page.locator('.invoice-item-price').innerText()).replace(/\D/g,'')),10223)
 await click(page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}));await click(page.getByRole('button',{name:'Preview Nota',exact:true}));assert.match(await page.locator('.receipt-preview-modal').innerText(),/10\.223/)
 await click(page.locator('.receipt-preview-modal').getByRole('button',{name:'Tutup',exact:true}));await click(page.getByRole('button',{name:'Kembali ke item',exact:true}));await click(page.getByRole('link',{name:'Daftar nota',exact:true}));const leave=page.getByRole('alertdialog',{name:'Buang perubahan nota?',exact:true});if(await leave.count())await click(leave.getByRole('button',{name:'Buang perubahan',exact:true}));await page.waitForURL('**/transaksi')
 if(native){await page.waitForFunction(async()=>(await window.__TAURI_INTERNALS__.invoke('load_invoice_session'))===null);assert.deepEqual(await invoke('load_transactions'),before)}
 await fs.mkdir('docs/testing/workflow-v2',{recursive:true});await fs.writeFile(`docs/testing/workflow-v2/calculator-${platform}-result.json`,JSON.stringify({pages:7,copies:3,singleSheets:3,doubleSheets:9,singleRate:777,doubleRate:888,paper:'F4',discount:100,total:10223,handoffExact:true,preview:true,transactionsUnchanged:true,native},null,2));console.log('PASS calculator v2 '+platform+': tarif aktual dan handoff halaman/rangkap/override/diskon utuh')
}finally{await browser.close()}
