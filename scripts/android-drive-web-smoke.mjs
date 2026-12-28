import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const folder='docs/testing/android-drive'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 for(const width of [399,768,1440]){
  const errors=[],page=await browser.newPage({viewport:{width,height:1000}})
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto('http://localhost:5173/backup?drivePreview=android')
  const panel=page.getByRole('region',{name:'Cadangan Android QA'})
  await panel.waitFor()
  await page.getByRole('button',{name:'Hubungkan Akun Google',exact:true}).click()
  await page.getByRole('button',{name:'Backup Sekarang',exact:true}).waitFor()
  assert.match(await panel.innerText(),/contoh@gmail.test/)
  assert.equal(await page.getByRole('button',{name:'Impor konfigurasi Desktop',exact:true}).count(),0)
  await page.getByRole('button',{name:'Backup Sekarang',exact:true}).click()
  await page.getByRole('button',{name:'Unduh & periksa',exact:true}).click()
  await panel.getByText('Unduhan valid. Backup siap dipulihkan ke Android QA.',{exact:true}).waitFor()
  await page.screenshot({path:`${folder}/preview-${width}.png`,fullPage:true})
  await page.getByRole('button',{name:'Pulihkan backup ini',exact:true}).click()
  const dialog=page.getByRole('alertdialog')
  await dialog.getByText('Pulihkan data Android QA?',{exact:true}).waitFor()
  assert.match(await dialog.innerText(),/tetap memakai versi sekarang/)
  await dialog.getByRole('button',{name:'Batal',exact:true}).click()
  await page.getByRole('button',{name:'Pulihkan backup ini',exact:true}).click()
  await page.getByRole('alertdialog').getByRole('button',{name:'Pulihkan data QA',exact:true}).click()
  await panel.getByText('Pratinjau pemulihan selesai. Data aplikasi tidak diubah.',{exact:true}).waitFor()
  await page.getByRole('button',{name:'Putuskan Akun',exact:true}).click()
  await page.getByRole('button',{name:'Hubungkan Akun Google',exact:true}).waitFor()
  await page.getByRole('button',{name:'Hubungkan Akun Google',exact:true}).click()
  assert.equal(await page.getByRole('button',{name:'Unduh & periksa',exact:true}).count(),1)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  assert.deepEqual(errors,[])
  console.log(`PASS ${width}: Android preview connect/upload/history/download/restore cancel+confirm/disconnect, no Desktop config, no overflow; mock only`)
  await page.close()
 }
}finally{await browser.close()}
