import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const base=process.env.NOTACOPY_URL??'http://localhost:5173'
const folder='docs/testing/optional-item-name'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 for(const width of[399,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1000}})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base+'/buat-nota')
  await page.getByRole('button',{name:'Smart Input',exact:true}).click()
  const send=async raw=>{await page.getByRole('textbox',{name:'Pesan transaksi',exact:true}).fill(raw);await page.getByRole('button',{name:'Kirim',exact:true}).click()}
  const count=async n=>page.waitForFunction(n=>document.querySelectorAll('.invoice-item').length===n,n)
  const follow=page.getByLabel('Lengkapi lewat percakapan',{exact:true})
  await send('FC-A4')
  await follow.getByText('Apa nama itemnya?',{exact:true}).waitFor()
  assert.equal(await page.locator('.invoice-item').count(),0)
  await page.screenshot({path:`${folder}/ask-${width}.png`})
  await send('KTP')
  await follow.getByText('Mau berapa lembar?',{exact:true}).waitFor()
  await send('3')
  await follow.getByText('Satu sisi atau dua sisi?',{exact:true}).waitFor()
  await follow.getByRole('button',{name:'Satu sisi',exact:true}).click()
  await count(1)
  assert.match(await page.locator('.smart-form-record').first().innerText(),/KTP/)
  await send('FC-A4 3 lembar dua sisi')
  await follow.getByRole('button',{name:'Lewati',exact:true}).waitFor()
  assert.equal(await page.locator('.invoice-item').count(),1)
  await follow.getByRole('button',{name:'Lewati',exact:true}).click()
  await count(2)
  assert.equal(await follow.count(),0)
  await send('FC-A4 untuk Ijazah 5 lembar satu sisi')
  await count(3)
  assert.equal(await follow.count(),0)
  await send('FC-A4')
  await send('5 lembar dua sisi')
  await follow.getByRole('button',{name:'Lewati',exact:true}).waitFor()
  await send('untuk Surat pengantar')
  await count(4)
  assert.match(await page.locator('.smart-form-record').last().innerText(),/Surat pengantar/)
  await send('FC-A4')
  await follow.getByRole('button',{name:'Lewati',exact:true}).waitFor()
  await follow.getByRole('button',{name:'Batal',exact:true}).click()
  await count(4)
  await page.getByRole('button',{name:'Input manual',exact:true}).click()
  const names=['KTP','','Ijazah','Surat pengantar'],amounts=[['3','0'],['0','3'],['5','0'],['0','5']]
  for(let index=0;index<4;index++){
   const input=page.getByRole('textbox',{name:`Nama item ${index+1}`,exact:true})
   if(!await input.isVisible())await page.getByRole('button',{name:`Ubah item ${index+1}`,exact:true}).click()
   assert.equal(await input.inputValue(),names[index])
   const editor=page.locator('.invoice-item').nth(index)
   const quantity=Number(amounts[index][0])+Number(amounts[index][1])
   assert.equal(await editor.getByLabel('Jumlah lembar',{exact:true}).inputValue(),String(quantity))
   assert.ok(await editor.getByRole('radio',{name:Number(amounts[index][1])>0?'Bolak-balik':'Satu sisi',exact:true}).isChecked())
  }
  assert.deepEqual(errors,[])
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await page.close()
 }
}finally{await browser.close()}
console.log('PASS tanya nama/teks/quick Lewati/input lengkap/nama tersedia/fleksibel/batal/jumlah tetap, 399/768/1440')
