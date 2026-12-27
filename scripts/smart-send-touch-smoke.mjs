import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'
const folder='docs/testing/smart-chat-send'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try {
  const page=await browser.newPage({viewport:{width:399,height:700},hasTouch:true,isMobile:true})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://127.0.0.1:5233/buat-nota')
  await page.getByRole('button',{name:'Smart Input',exact:true}).tap()
  const input=page.getByRole('textbox',{name:'Pesan transaksi',exact:true})
  await input.fill('Fotokopi F4 35 lembar')
  await page.getByRole('button',{name:'Kirim',exact:true}).tap()
  await page.getByRole('form',{name:'Lengkapi layanan'}).waitFor()
  assert.equal(await input.evaluate(e=>document.activeElement===e),true)
  assert.equal(await input.inputValue(),'')
  assert.equal(await page.locator('.smart-message.user').count(),1)
  await page.screenshot({path:`${folder}/browser-touch-form.png`})
  await page.locator('.smart-conversation').evaluate(e=>e.scrollTop=0)
  await page.screenshot({path:`${folder}/browser-prompt-before-form.png`})
  await page.getByRole('button',{name:'Batalkan usulan',exact:true}).tap()
  await input.fill('jadi berapa semuanya?')
  await input.press('Control+Enter')
  assert.equal(await input.inputValue(),'jadi berapa semuanya?')
  await page.getByRole('button',{name:'Kirim',exact:true}).tap()
  await page.getByText('Total nota sementara',{exact:false}).waitFor()
  assert.equal(await page.locator('.smart-message.user').count(),2)
  assert.deepEqual(errors,[])
  await fs.writeFile(`${folder}/browser-touch-result.json`,JSON.stringify({touchSingleTap:true,focusRetained:true,oneMessagePerTap:true,ctrlEnterDoesNotSend:true,realAndroidIme:false},null,2))
  console.log('PASS touch composer: satu ketukan, fokus dipertahankan, tanpa shortcut; IME fisik diuji terpisah')
} finally {await browser.close()}
