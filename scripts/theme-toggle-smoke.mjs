import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
await mkdir('artifacts/theme-toggle',{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 for(const width of [320,399,768,1440]){
  const page=await browser.newPage({viewport:{width,height:900}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(12000)
  await page.goto('http://localhost:5173/pengaturan')
  const toggle=page.getByRole('switch',{name:'Tema gelap',exact:true})
  await toggle.waitFor();await page.waitForFunction(()=>!document.querySelector('[role="switch"][aria-label="Tema gelap"]').disabled)
  assert.equal(await page.locator('.settings-nav-item').filter({hasText:'Tampilan'}).count(),0)
  assert.equal(await toggle.getAttribute('aria-checked'),'false')
  const initial=await page.evaluate(()=>[...document.querySelectorAll('.topbar-right>*')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.getBoundingClientRect().toJSON()))
  assert.ok(initial.every(r=>r.left>=0&&r.right<=width+1),JSON.stringify(initial))
  await toggle.click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark')
  assert.equal(await toggle.getAttribute('aria-checked'),'true')
  await page.screenshot({path:'artifacts/theme-toggle/dark-'+width+'.png',fullPage:true})
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark')
  await toggle.focus();await toggle.press('Space');await page.waitForFunction(()=>document.documentElement.dataset.theme==='light')
  await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.theme==='light')
  // Storage failure leaves current theme active and permits retry.
  await page.evaluate(()=>{window.__originalThemeSet=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='notacopy-demo-theme-v1')throw Error('QA storage unavailable');return window.__originalThemeSet.call(this,key,value)}})
  await toggle.click();await page.getByRole('alert').filter({hasText:'Pengaturan gagal disimpan'}).first().waitFor()
  assert.equal(await toggle.getAttribute('aria-checked'),'false');assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'light')
  await page.evaluate(()=>{Storage.prototype.setItem=window.__originalThemeSet;window.__themeWrites=0;Storage.prototype.setItem=function(key,value){if(key==='notacopy-demo-theme-v1')window.__themeWrites++;return window.__originalThemeSet.call(this,key,value)};const button=document.querySelector('[role="switch"][aria-label="Tema gelap"]');button.click();button.click()})
  await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark')
  assert.equal(await page.evaluate(()=>window.__themeWrites),1,'Repeated activation while saving is ignored')
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  assert.deepEqual(errors,[])
  await toggle.click();await page.waitForFunction(()=>document.documentElement.dataset.theme==='light')
  await page.screenshot({path:'artifacts/theme-toggle/light-'+width+'.png',fullPage:true})
  console.log('PASS theme toggle',width,'menu removed, instant save, reload, keyboard, failure/retry, repeated activation, navbar fit')
  await page.close()
 }
}finally{await browser.close()}
