import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
await mkdir('artifacts/service-codes',{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 for(const width of process.env.SERVICE_CODE_WIDTH?[Number(process.env.SERVICE_CODE_WIDTH)]:[399,1440]){
  const page=await browser.newPage({viewport:{width,height:1000}}),errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto('http://localhost:5173/layanan')
  await page.locator('.service-list-row').filter({hasText:'PR-BW-A4'}).waitFor()
  await page.locator('.service-list-row').filter({hasText:'PR-C-A4'}).waitFor()
  await page.getByRole('button',{name:'Tambah',exact:true}).click()
  const editor=page.locator('.service-editor-form'),name=editor.getByLabel('Nama layanan',{exact:true}),code=editor.getByLabel('Kode layanan',{exact:true})
  await page.waitForFunction(()=>document.querySelector('.service-editor-form input')?.value==='Layanan baru')
  assert.equal(await code.inputValue(),'FC')
  await name.fill('Print hitam putih A5')
  await editor.getByRole('combobox',{name:'Jenis layanan',exact:true}).evaluate(node=>{
   for(const element of document.querySelectorAll('*'))if(element instanceof HTMLElement&&(element.scrollHeight>element.clientHeight||element.scrollWidth>element.clientWidth))element.scrollTo({top:element.scrollTop,left:element.scrollLeft,behavior:'instant'})
   node.scrollIntoView({block:'center',behavior:'instant'});node.focus({preventScroll:true})
  })
  await editor.getByRole('combobox',{name:'Jenis layanan',exact:true}).press('ArrowDown')
  await page.getByRole('option',{name:/^Print/}).click()
  assert.equal(await code.inputValue(),'PR-BW-A5')
  await name.fill('Print warna A5');assert.equal(await code.inputValue(),'PR-C-A5')
  await editor.screenshot({path:`artifacts/service-codes/default-${width}.png`})
  await code.fill('TOKO-01');await name.fill('Print hitam putih A4');assert.equal(await code.inputValue(),'TOKO-01')
  await page.locator('.service-list-row').filter({hasText:'PR-C-A4'}).click()
  await name.fill('Print warna A4 revisi');assert.equal(await code.inputValue(),'PR-C-A4','Kode master tersimpan tidak diganti otomatis')
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  assert.deepEqual(errors,[]);await page.close()
  console.log(`PASS ${width}: seed FC/PR-BW/PR-C, new code, kind/color/paper, manual and existing code preserved`)
 }
}finally{await browser.close()}
