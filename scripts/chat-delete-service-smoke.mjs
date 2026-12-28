import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const base=process.env.NOTACOPY_URL??'http://localhost:5173'
await fs.mkdir('docs/testing/chat-delete-service',{recursive:true})
try{
 for(const width of[399,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1000}})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base+'/kalkulator')
  await page.locator('.calc-layout').waitFor()
  await page.getByRole('button',{name:'Buat Nota dari hasil ini',exact:true}).click()
  await page.locator('.invoice-item').waitFor()
  await page.getByRole('button',{name:'Smart Input',exact:true}).click()
  const send=async text=>{await page.getByRole('textbox',{name:'Pesan transaksi',exact:true}).fill(text);await page.getByRole('button',{name:'Kirim',exact:true}).click()}
  const itemCount=async count=>{await page.waitForFunction(count=>document.querySelectorAll('.invoice-item').length===count,count)}
  await send('hapus fc-a4')
  await itemCount(0)
  await page.getByText('Fotokopi A4 dikeluarkan dari nota.',{exact:true}).waitFor()
  assert.equal(await page.getByRole('form',{name:'Lengkapi layanan',exact:true}).count(),0)
  await send('undo');await itemCount(1)
  await send('Fotokopi A4 3 lembar satu sisi');await itemCount(2)
  await send('hapus fc-a4')
  const choices=page.getByLabel('Klarifikasi perintah',{exact:true})
  await choices.waitFor()
  assert.equal(await page.locator('.invoice-item').count(),2)
  await choices.getByRole('button',{name:/Item 2:/}).click();await itemCount(1)
  await send('hapus FC-TIDAKADA')
  await page.getByText(/Tidak ada item "FC-TIDAKADA"/).waitFor()
  assert.equal(await page.locator('.invoice-item').count(),1)
  assert.equal(await page.getByRole('form',{name:'Lengkapi layanan',exact:true}).count(),0)
  // Perintah harus tetap dikenali ketika usulan lain sedang menunggu jawaban.
  await send('Fotokopi A4')
  await page.getByText('Mau berapa lembar?',{exact:true}).waitFor()
  await send('hapus fc-a4');await itemCount(0)
  await send('batal')
  await send('Fotokopi A4 2 lembar satu sisi');await itemCount(1)
  assert.deepEqual(errors,[])
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await page.locator('.smart-message-form').scrollIntoViewIfNeeded()
  await page.screenshot({path:`docs/testing/chat-delete-service/chat-${width}.png`})
  await page.close()
 }
}finally{await browser.close()}
console.log('PASS hapus kode/ambigu/pilih/undo/tidak ditemukan/pending tidak menelan perintah/master tetap tersedia, 399/768/1440')
