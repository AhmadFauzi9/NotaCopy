import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const folder='docs/testing/backup-draft-back'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const nativeBack=page=>page.evaluate(()=>{if(!window.__notacopyDismissTopLayer?.())history.back()})
try{
 for(const width of [399,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1000},hasTouch:true}),errors=[]
  page.setDefaultTimeout(12000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://localhost:5173/kalkulator')
  await page.getByRole('link',{name:'Transaksi',exact:true}).filter({visible:true}).first().click()
  await page.getByRole('heading',{name:'Daftar Transaksi',exact:true}).waitFor()
  await page.evaluate(async()=>{
   const {MockTransactionRepository}=await import('/src/repositories/mock/MockTransactionRepository.ts')
   const original=MockTransactionRepository.prototype.list
   MockTransactionRepository.prototype.list=function(){
    if(!this.__seeded){const source=original.call(this)[0];this.transactions=[{...source,id:'QA-WAITING',customer:'QA Salinan',status:'Menunggu',draft:false,payments:[],pinned:false}];this.__seeded=true}
    return original.call(this)
   }
   window.scrollTo(0,0)
   const el=document.querySelector('h1'),r=el.getBoundingClientRect()
   const send=(type,dy)=>{const t=new Touch({identifier:1,target:el,clientX:r.x+10,clientY:r.y+10+dy});el.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:[t],changedTouches:[t]}))}
   send('touchstart',0);send('touchmove',180);send('touchend',180)
  })
  const source=()=>page.locator('tr[data-transaction-id="QA-WAITING"]')
  await source().waitFor()
  const copy=async()=>{await source().getByRole('button',{name:/Tindakan/}).click();await page.getByRole('menuitem',{name:'Duplikat nota',exact:true}).click();await page.getByRole('tab',{name:'Draft',exact:true,selected:true}).waitFor();const row=page.locator('tr.is-recent-copy');await row.waitFor();return {id:await row.getAttribute('data-transaction-id'),label:await row.locator('.customer-name').innerText()}}
  const first=await copy();assert.match(first.label,/^DRF-\d{6,}$/)
  assert.match(await page.locator('tr.is-recent-copy').innerText(),/Menunggu/)
  assert.equal(await page.locator('tr.is-recent-copy .invoice-row-number').innerText(),'#1')
  await page.getByRole('tab',{name:'Semua nota',exact:true}).click()
  const second=await copy();assert.notEqual(second.label,first.label);assert.notEqual(second.id,first.id)
  await page.locator('summary').filter({hasText:'Cari dan filter nota'}).click()
  const search=page.getByRole('textbox',{name:'Cari nomor nota atau pelanggan',exact:true})
  await search.fill(first.label);assert.equal(await page.locator('tbody>tr').count(),1)
  assert.match(await page.locator('tbody>tr').innerText(),new RegExp(first.label))
  await search.fill('')
  await page.locator(`tr[data-transaction-id="${second.id}"] .invoice-link`).click()
  await page.getByRole('dialog',{name:'Detail nota',exact:true}).waitFor()
  await nativeBack(page)
  await page.getByRole('dialog',{name:'Detail nota',exact:true}).waitFor({state:'hidden'})
  assert.ok(page.url().endsWith('/transaksi'))
  await page.screenshot({path:`${folder}/drafts-${width}.png`,fullPage:true})
  await nativeBack(page);await page.waitForURL('**/kalkulator')
  await page.goto('http://localhost:5173/backup?drivePreview=android')
  const panel=page.getByRole('region',{name:'Cadangan Android QA'})
  await panel.getByRole('button',{name:'Hubungkan Akun Google',exact:true}).click()
  await panel.getByRole('button',{name:'Backup Sekarang',exact:true}).click()
  await panel.getByRole('button',{name:'Backup Sekarang',exact:true}).click()
  const rows=panel.locator('.native-drive-history article')
  await rows.nth(1).waitFor()
  const names=await rows.locator('strong').allTextContents()
  for(const name of names)assert.match(name,/^NotaCopy_\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}-\d{3}\.notacopy$/)
  assert.notEqual(names[0],names[1])
  await rows.first().getByRole('button',{name:/Hapus backup/}).click()
  await nativeBack(page)
  await page.getByRole('alertdialog').waitFor({state:'hidden'})
  assert.equal(await rows.count(),2)
  await rows.first().getByRole('button',{name:/Hapus backup/}).click()
  await page.getByRole('alertdialog').getByRole('button',{name:'Batal',exact:true}).click()
  assert.equal(await rows.count(),2)
  await rows.first().getByRole('button',{name:/Hapus backup/}).click()
  await page.getByRole('alertdialog').getByRole('button',{name:'Hapus backup',exact:true}).click()
  await page.waitForFunction(()=>document.querySelectorAll('.native-drive-history article').length===1)
  assert.equal(await rows.locator('strong').innerText(),names[1])
  await page.screenshot({path:`${folder}/backup-${width}.png`,fullPage:true})
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  assert.deepEqual(errors,[])
  console.log(`PASS ${width}: stable searchable draft references, waiting preserved, card ordinal/new-copy, back closes modal before route; backup datetime only, back/cancel no delete, confirm removes selected mock only.`)
  await page.close()
 }
}finally{await browser.close()}
