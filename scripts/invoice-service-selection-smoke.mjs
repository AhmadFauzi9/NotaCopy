import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const common={kind:'copy',unit:'lembar',category:'Fotokopi',tiers:[],volumePricingEnabled:false,active:true,favorite:true}
const catalog={services:[{...common,id:'qa-copy-a4',code:'FC-A4',name:'Fotokopi A4 QA',price:250,duplexPrice:350,paperPricing:{A4:{price:250,duplexPrice:350}}},{...common,id:'qa-copy-f4',code:'FC-F4',name:'Fotokopi F4 QA',price:300,duplexPrice:450,paperPricing:{F4:{price:300,duplexPrice:450}}},{...common,id:'qa-binding',code:'JL-SP',name:'Jilid spiral QA',kind:'unit',unit:'buku',category:'Jilid',price:6000}],paperSizes:[{id:'A4',name:'A4',active:true,favorite:true,default:false},{id:'F4',name:'F4',active:true,favorite:true,default:true}]}
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
await mkdir('artifacts/invoice-service-selection',{recursive:true})
try{
 for(const width of [320,399,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1000}}),errors=[]
  page.on('pageerror',error=>errors.push(error.message));page.setDefaultTimeout(12000)
  await page.addInitScript(c=>localStorage.setItem('notacopy-demo-catalog-v1',JSON.stringify(c)),catalog)
  await page.goto('http://localhost:5173/buat-nota')
  const chooseCard=async name=>{const card=page.locator('.service-choice').filter({has:page.getByText(name,{exact:true})});await card.click()}
  await chooseCard('Fotokopi A4 QA')
  const first=page.locator('.invoice-item').nth(0),editor=first.locator('.invoice-item-editor')
  await editor.waitFor();assert.equal(await editor.getByRole('combobox').count(),0,'Card selection must not require another service selection')
  assert.match(await editor.locator('.invoice-item-service-selected').innerText(),/Fotokopi A4 QA/)
  assert.match(await editor.locator('.service-paper-value').innerText(),/^A4/)
  await editor.getByRole('textbox',{name:'Nama item 1',exact:true}).fill('Naskah pelanggan')
  await editor.getByRole('spinbutton',{name:'Jumlah lembar',exact:true}).fill('5')
  const price=async(item,expected)=>assert.equal((await item.locator('.invoice-item-price').innerText()).replace(/[^0-9]/g,''),String(expected))
  await price(first,1250)
  await editor.getByRole('radiogroup',{name:'Sisi cetak',exact:true}).getByText('Bolak-balik',{exact:true}).click();await price(first,1750)
  await editor.getByRole('button',{name:'Ganti layanan item 1',exact:true}).click()
  await editor.getByRole('combobox',{name:'Layanan pengganti item 1',exact:true}).click()
  await page.getByRole('option',{name:'Fotokopi F4 QA (FC-F4)',exact:true}).click()
  assert.equal(await editor.getByRole('combobox').count(),0)
  assert.match(await editor.locator('.service-paper-value').innerText(),/^F4/);await price(first,2250)
  assert.equal(await editor.getByRole('textbox',{name:'Nama item 1',exact:true}).inputValue(),'Naskah pelanggan')
  assert.equal(await editor.getByRole('spinbutton',{name:'Jumlah lembar',exact:true}).inputValue(),'5')
  await editor.getByRole('button',{name:'Ganti layanan item 1',exact:true}).click();await editor.getByRole('button',{name:'Batal ganti layanan',exact:true}).click();await price(first,2250)
  await editor.getByRole('radiogroup',{name:'Sisi cetak',exact:true}).getByText('Satu sisi',{exact:true}).click();await price(first,1500)
  await first.screenshot({path:'artifacts/invoice-service-selection/item-'+width+'.png'})
  await chooseCard('Fotokopi A4 QA');assert.equal(await page.locator('.invoice-item').count(),2);await price(first,1500)
  await chooseCard('Jilid spiral QA');assert.equal(await page.locator('.invoice-item').count(),3)
  const unit=page.locator('.invoice-item').nth(2);await unit.getByRole('spinbutton',{name:'Jumlah (buku)',exact:true}).fill('3');await price(unit,18000)
  assert.equal(await unit.locator('.invoice-item-editor').getByRole('combobox').count(),0)
  await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).last().click()
  await page.getByRole('textbox',{name:'Nama pelanggan',exact:true}).fill('Pelanggan QA')
  await page.getByRole('button',{name:'Preview Nota',exact:true}).click()
  const preview=page.getByRole('dialog',{name:'Preview nota',exact:true});await preview.waitFor()
  assert.match(await preview.innerText(),/19[.]750/);assert.match(await preview.innerText(),/Naskah pelanggan/);assert.match(await preview.innerText(),/Fotokopi F4 QA/);assert.match(await preview.innerText(),/Jilid spiral QA/)
  await page.screenshot({path:'artifacts/invoice-service-selection/preview-'+width+'.png'})
  assert.equal(await page.locator('.invoice-item').count(),3)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  assert.deepEqual(errors,[]);await page.close();console.log('PASS service-card flow',width,'no repeated choice, correct paper/rates, optional change/cancel, quantity/name kept, 3 items and correct preview total')
 }
}finally{await browser.close()}
