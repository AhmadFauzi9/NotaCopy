import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
const folder='artifacts/background-scheduler';await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of [320,399,768,1440])for(const mode of ['light','dark']){
 const page=await browser.newPage({viewport:{width,height:900}})
 await page.addInitScript(mode=>localStorage.setItem('notacopy-demo-theme-v1',mode==='dark'?'Gelap':'Terang'),mode)
 await page.route(/https:\/\/(accounts|www.googleapis|oauth2.googleapis)\./,route=>route.abort())
 await page.goto('http://localhost:5173/backup?drivePreview=scheduler')
 const panel=page.getByRole('region',{name:'Jadwal backup Google Drive'})
 const enabled=panel.getByLabel('Aktifkan jadwal backup'),background=panel.getByLabel('Jalankan juga saat aplikasi ditutup normal')
 await enabled.waitFor();assert.ok(!await enabled.isChecked());assert.ok(await background.isDisabled())
 await enabled.check();await background.check();await panel.getByRole('button',{name:'Simpan jadwal'}).click()
 const dialog=page.getByRole('alertdialog',{name:'Aktifkan backup Drive otomatis?'})
 await dialog.waitFor();assert.ok((await dialog.innerText()).includes('force stop'));await dialog.getByRole('button',{name:'Batal',exact:true}).click();await panel.getByText('Tidak aktif',{exact:true}).waitFor()
 await panel.getByRole('button',{name:'Simpan jadwal'}).click();await page.getByRole('button',{name:'Setujui & simpan',exact:true}).click()
 await panel.getByText('Menunggu jadwal',{exact:true}).waitFor();assert.ok(await background.isChecked())
 await panel.getByText(/Pratinjau browser tidak mendaftarkan/).waitFor()
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await panel.screenshot({path:`${folder}/${mode}-${width}.png`})
 await enabled.uncheck();await panel.getByRole('button',{name:'Simpan jadwal'}).click();await panel.getByText('Tidak aktif',{exact:true}).waitFor();assert.ok(await background.isDisabled())
 results.push({width,mode,result:'PASS browser preview only; OS registration/native NOT VERIFIED'});await page.close()
}await writeFile(folder+'/results.json',JSON.stringify(results,null,2));console.log('PASS 8 background settings viewport/theme cases: opt-in, consent cancel/save, truthful preview status, disable, no overflow')
}finally{await browser.close()}
