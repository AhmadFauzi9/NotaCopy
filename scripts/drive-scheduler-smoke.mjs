import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const directory='artifacts/drive-scheduler'
await mkdir(directory,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 for(const width of [399,768,1440]){
  const page=await browser.newPage({viewport:{width,height:900}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message));let external=0
  await page.route(/https:\/\/(accounts|www.googleapis|oauth2.googleapis)\./,route=>{external++;return route.abort()})
  await page.goto('http://localhost:5173/backup?drivePreview=scheduler')
  const panel=page.getByRole('region',{name:'Jadwal backup Google Drive'})
  await panel.getByText('Tidak aktif',{exact:true}).waitFor()
  assert.equal(await panel.getByLabel('Aktifkan jadwal dalam aplikasi').isChecked(),false)
  assert.equal(await panel.getByLabel('Jam backup').inputValue(),'21:00')
  await panel.getByRole('combobox',{name:'Frekuensi backup'}).click();await page.getByRole('option',{name:'Mingguan',exact:true}).click()
  await panel.getByRole('combobox',{name:'Hari backup'}).click();await page.getByRole('option',{name:'Rabu',exact:true}).click()
  await panel.getByLabel('Jam backup').fill('21:15');await panel.getByLabel('Aktifkan jadwal dalam aplikasi').check()
  await panel.getByRole('button',{name:'Simpan jadwal'}).click();await page.getByRole('button',{name:'Batal',exact:true}).click()
  await panel.getByText('Tidak aktif',{exact:true}).waitFor()
  await panel.getByRole('button',{name:'Simpan jadwal'}).click();await page.getByRole('button',{name:'Setujui & simpan'}).click()
  await panel.getByText('Menunggu jadwal',{exact:true}).waitFor()
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  await page.screenshot({path:`${directory}/weekly-${width}.png`,fullPage:true})
  await panel.getByLabel('Aktifkan jadwal dalam aplikasi').uncheck();await panel.getByRole('button',{name:'Simpan jadwal'}).click();await panel.getByText('Tidak aktif',{exact:true}).waitFor()
  assert.deepEqual(errors,[]);assert.equal(external,0);await page.close()
  console.log(`PASS scheduler preview ${width}px: default off, weekly/time, consent cancel/save, disable, no overflow/Google requests`)
 }
}finally{await browser.close()}
