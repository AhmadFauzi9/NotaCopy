import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const before=process.env.NOTACOPY_BEFORE==='1',folder='docs/testing/compact-buttons'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const result={}
try{
 for(const width of[1440,1024,399,320]){
  const page=await browser.newPage({viewport:{width,height:950}})
  const metric=locator=>locator.evaluate(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return{height:r.height,width:r.width,font:s.fontSize,padding:s.padding,gap:s.gap}})
  for(const [name,route]of[['dashboard','/'],['transactions','/transaksi'],['calculator','/kalkulator'],['services','/pengaturan?bagian=services']]){
   await page.goto('http://127.0.0.1:5233'+route);await page.locator('.page-heading h1').first().waitFor()
   result[width+'-'+name]={}
   if(name==='dashboard'||name==='transactions'){
    result[width+'-'+name].create=await metric(page.locator('.page-heading a[href="/buat-nota"]'))
    if(width===1440)result[width+'-'+name].sidebar=await metric(page.locator('.sidebar .primary-create'))
   }
   if(name==='transactions')result[width+'-'+name].filter=await metric(page.getByRole('tab',{name:'Semua nota',exact:true}))
   if(name==='services'){
    const add=page.locator('.service-list-heading button');await add.waitFor();result[width+'-'+name].add=await metric(add)
    if(!before)assert.equal(result[width+'-'+name].add.height,width<=760?44:36)
   }
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow '+name+' '+width)
   await page.screenshot({path:`${folder}/${before?'before':'after'}-${name}-${width}.png`})
   if(name==='transactions'){
    await page.locator('.transaction-menu-trigger').first().click()
    const detail=page.getByRole('menuitem',{name:'Lihat detail',exact:true});await detail.waitFor()
    result[width+'-'+name].menu=await metric(detail)
    if(!before)assert.equal(result[width+'-'+name].menu.height,width<=760?44:36)
    await page.screenshot({path:`${folder}/${before?'before':'after'}-action-menu-${width}.png`})
    await page.keyboard.press('Escape')
   }
  }
  await page.goto('http://127.0.0.1:5233/buat-nota');await page.getByRole('button',{name:'Smart Input',exact:true}).click()
  const input=page.getByRole('textbox',{name:'Pesan transaksi',exact:true})
  await input.fill('FC F4 50 lembar');await page.getByRole('button',{name:'Kirim',exact:true}).click()
  const reply=page.getByRole('button',{name:'Dua sisi',exact:true});await reply.waitFor()
  result[width+'-smart']={reply:await metric(reply)}
  if(!before)assert.equal(result[width+'-smart'].reply.height,32)
  await page.screenshot({path:`${folder}/${before?'before':'after'}-smart-${width}.png`})
  await reply.click();await page.locator('.smart-form-record').waitFor()
  await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).click()
  await page.getByRole('radio',{name:'Lunas',exact:true}).check()
  await page.getByRole('button',{name:'Uang Pas',exact:true}).click()
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Checkout overflow '+width)
  await page.screenshot({path:`${folder}/${before?'before':'after'}-checkout-${width}.png`})
  await page.getByRole('button',{name:'Kembali ke item',exact:true}).click()
  await page.close()
 }
 if(!before){
  const previous=JSON.parse(await fs.readFile(`${folder}/before.json`,'utf8'))
  for(const[key,value]of Object.entries(result)){
   if(value.create)assert.deepEqual(value.create,previous[key].create,'Buat Nota header berubah '+key)
   if(value.sidebar)assert.deepEqual(value.sidebar,previous[key].sidebar,'Buat Nota sidebar berubah '+key)
  }
 }
 await fs.writeFile(`${folder}/${before?'before':'after'}.json`,JSON.stringify(result,null,2))
 console.log('PASS '+(before?'before capture':'compact buttons, protected create actions, responsive and checkout'))
}finally{await browser.close()}
