import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const folder='docs/testing/wholesale-phone-reference'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try {
 const results=[]
 for(const width of [320,399,600,1024,1440]) {
  const page=await browser.newPage({viewport:{width,height:1000}})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://127.0.0.1:5233/pengaturan?bagian=services')
  const rows=page.locator('.pricing-table tbody tr');await rows.first().waitFor()
  const mobile=width<=760
  assert.equal(await rows.first().evaluate(e=>getComputedStyle(e).display),'table-row')
  if(mobile) {
   const headers=await page.locator('.pricing-table th:visible').evaluateAll(ns=>ns.map(n=>n.innerText.trim()))
   assert.deepEqual(headers,['Rentang','Satu sisi (Rp)','Dua sisi (Rp)','Hapus'])
   const originalMin=await page.getByLabel('Mulai kuantitas tingkat 1',{exact:true}).inputValue()
   const originalMax=await page.getByLabel('Sampai kuantitas tingkat 1',{exact:true}).inputValue()
   await rows.first().getByRole('button',{name:/Ubah rentang/}).click()
   let modal=page.getByRole('alertdialog',{name:'Ubah rentang',exact:true})
   await modal.waitFor();assert.equal(await modal.getByRole('checkbox').count(),0)
   await modal.getByLabel('Mulai rentang',{exact:true}).fill('2')
   await modal.getByRole('button',{name:'Batal',exact:true}).click()
   assert.equal(await page.getByLabel('Mulai kuantitas tingkat 1',{exact:true}).inputValue(),originalMin)
   await rows.first().getByRole('button',{name:/Ubah rentang/}).click()
   await modal.getByLabel('Sampai rentang',{exact:true}).fill('88')
   await modal.getByRole('button',{name:'Gunakan rentang',exact:true}).click()
   assert.equal(await page.getByLabel('Sampai kuantitas tingkat 1',{exact:true}).inputValue(),'88')
   assert.match(await rows.first().innerText(),/1–88/)
   assert.ok(await page.getByRole('button',{name:'Simpan rentang harga',exact:true}).isEnabled())
   await rows.first().getByRole('button',{name:/Ubah rentang/}).click()
   await modal.getByLabel('Sampai rentang',{exact:true}).fill(originalMax)
   await modal.getByRole('button',{name:'Gunakan rentang',exact:true}).click()
   await rows.last().getByRole('button',{name:/Ubah rentang/}).click()
   await modal.getByRole('checkbox',{name:'Tanpa batas maksimum',exact:true}).uncheck()
   await modal.getByLabel('Sampai rentang',{exact:true}).fill('')
   await modal.getByRole('button',{name:'Gunakan rentang',exact:true}).click()
   assert.match(await modal.getByRole('alert').innerText(),/Batas akhir/)
   await modal.getByRole('button',{name:'Batal',exact:true}).click()
   assert.match(await rows.last().innerText(),/Tanpa batas/)
   await page.getByLabel('Tarif dua sisi tingkat 1',{exact:true}).fill('777')
   await page.getByRole('button',{name:'Simpan rentang harga',exact:true}).click()
   await page.getByText('Rentang harga tersimpan.',{exact:true}).waitFor()
   await page.getByLabel('Jumlah uji harga',{exact:true}).fill('2')
   await page.getByRole('combobox',{name:'Sisi uji',exact:true}).click()
   await page.getByRole('option',{name:'Dua sisi',exact:true}).click()
   assert.match(await page.locator('.pricing-preview').innerText(),/1\.554/)
   await page.locator('.pricing-table').evaluate(e=>{e.scrollIntoView({block:'start'});window.scrollBy(0,-180)})
   await page.screenshot({path:`${folder}/table-${width}.png`})
   const count=await rows.count()
   await rows.last().getByRole('button',{name:/Hapus tingkat harga/}).click()
   assert.equal(await rows.count(),count-1)
   await page.getByRole('button',{name:'Tambah rentang',exact:true}).click()
   assert.equal(await rows.count(),count)
   await rows.last().getByRole('button',{name:/Ubah rentang/}).click()
   assert.equal(await modal.getByRole('checkbox').count(),1)
   await modal.getByRole('button',{name:'Batal',exact:true}).click()
  } else {
   assert.equal(await page.locator('.pricing-mobile-range:visible').count(),0)
   assert.ok(await page.getByLabel('Mulai kuantitas tingkat 1',{exact:true}).isVisible())
   assert.ok(await page.getByLabel('Sampai kuantitas tingkat 1',{exact:true}).isVisible())
  }
  assert.ok(await page.locator('.pricing-table-scroll').evaluate(e=>e.scrollWidth<=e.clientWidth+1||innerWidth>760))
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  if(!mobile){await rows.first().scrollIntoViewIfNeeded();await page.screenshot({path:`${folder}/table-${width}.png`})}
  if(mobile){
   await page.goto('http://127.0.0.1:5233/pengaturan?bagian=services&layanan=bind')
   await page.locator('.pricing-table-unit').waitFor()
   assert.equal(await page.locator('.pricing-table th:visible').count(),3)
   assert.equal(await page.getByLabel('Tarif dua sisi tingkat 1',{exact:true}).count(),0)
   assert.ok(await page.locator('.pricing-table-scroll').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
   await page.locator('.pricing-table tbody tr').first().getByRole('button',{name:/Ubah rentang/}).click()
   await page.getByRole('alertdialog',{name:'Ubah rentang',exact:true}).getByRole('button',{name:'Batal',exact:true}).click()
  }
  assert.deepEqual(errors,[])
  results.push({width,mobile,table:true,rangeModal:mobile,duplexAndEngine:mobile,noPageOverflow:true,desktopPreserved:!mobile})
  await page.close()
 }
 await fs.writeFile(`${folder}/result.json`,JSON.stringify(results,null,2))
 console.log('PASS phone reference table, range modal, cancel, duplex pricing, add/delete, desktop preserved')
}finally{await browser.close()}
