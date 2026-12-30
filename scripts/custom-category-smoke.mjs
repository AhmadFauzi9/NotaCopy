import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const folder='artifacts/custom-category';await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{
 for(const width of [399,1440])for(const theme of ['light','dark']){
  const page=await browser.newPage({viewport:{width,height:900}});page.setDefaultTimeout(12000)
  await page.addInitScript(theme=>localStorage.setItem('notacopy-demo-theme-v1',theme==='dark'?'Gelap':'Terang'),theme)
  await page.goto('http://localhost:5173/pengaturan?bagian=profile')
  const reopen=async()=>{await page.getByRole('link',{name:'Kalkulator',exact:true}).filter({visible:true}).first().click();await page.waitForURL('**/kalkulator');await page.goBack()}
  const choice=()=>page.getByRole('combobox',{name:'Kategori usaha',exact:true}),custom=()=>page.getByRole('textbox',{name:'Kategori usaha lainnya',exact:true})
  await choice().click();await page.getByRole('option',{name:'Lainnya',exact:true}).click();await custom().waitFor()
  await custom().fill('   ');await page.getByRole('button',{name:'Simpan perubahan',exact:true}).click();await page.getByText('Isi kategori usaha Anda.',{exact:true}).waitFor()
  await custom().fill('  Studio Desain & Cetak  ');await choice().click();await page.getByRole('option',{name:'Percetakan',exact:true}).click();assert.equal(await custom().count(),0)
  await choice().click();await page.getByRole('option',{name:'Lainnya',exact:true}).click();assert.equal(await custom().inputValue(),'  Studio Desain & Cetak  ')
  await page.getByRole('button',{name:'Simpan perubahan',exact:true}).click();await page.getByText('Profil usaha tersimpan.',{exact:true}).waitFor();await reopen();await custom().waitFor();assert.equal(await custom().inputValue(),'Studio Desain & Cetak');assert.equal((await choice().innerText()).trim(),'Lainnya')
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.locator('.business-profile-identity').screenshot({path:`${folder}/${theme}-${width}.png`})
  await choice().click();await page.getByRole('option',{name:'Percetakan',exact:true}).click();await page.getByRole('button',{name:'Simpan perubahan',exact:true}).click();await page.getByText('Profil usaha tersimpan.',{exact:true}).waitFor();await reopen();await choice().waitFor();assert.equal((await choice().innerText()).trim(),'Percetakan');assert.equal(await custom().count(),0)
  results.push({width,theme,result:'PASS custom/standard session save/reopen, trim, blank validation, switch retention; isolated browser data'});await page.close()
 }
 await writeFile(folder+'/results.json',JSON.stringify(results,null,2));console.log('PASS 4 category browser cases: validation, switching, custom save/reopen and standard save/reopen')
}finally{await browser.close()}
