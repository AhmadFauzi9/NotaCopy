import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
const origin=process.env.NOTACOPY_QA_ORIGIN??'http://localhost:5173'
const folder='artifacts/qa016-audit/settings-feedback';await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of [399,1440])for(const mode of ['light','dark'])for(const screen of ['printer','profile','receipt']){
 const page=await browser.newPage({viewport:{width,height:900}})
 await page.addInitScript(mode=>localStorage.setItem('notacopy-demo-theme-v1',mode==='dark'?'Gelap':'Terang'),mode)
 await page.goto(origin+'/pengaturan?bagian=printer')
 await page.getByRole('heading',{name:'Pilihan cetak',exact:true}).waitFor()
 await page.evaluate(async screen=>{const f=await import('/scripts/settings-refinement-fixture.ts');window.__qa016SaveOk=false;window.__qa016Dirty=[];const host=document.createElement('section');host.className='page-content';document.getElementById('root').replaceChildren(host);const Component=screen==='profile'?f.ProfileSettingsPage:screen==='receipt'?f.ReceiptTemplatePage:f.PreferenceSettingsPage;f.createRoot(host).render(f.createElement(f.DemoContext.Provider,{value:{settings:structuredClone(f.demoSettings),native:false,updateSettings:async()=>window.__qa016SaveOk}},f.createElement(Component,{category:'printer',onDirtyChange:dirty=>window.__qa016Dirty.push(dirty)})))},screen)
 const save=page.getByRole('button',{name:screen==='receipt'?'Simpan desain nota':'Simpan perubahan',exact:true})
 await save.click()
 const error=page.locator('.field-feedback-error')
 await error.waitFor()
 assert.equal(await error.getAttribute('role'),'alert')
 assert.match(await error.innerText(),/gagal/)
 assert.equal(await page.locator('.field-feedback-success').count(),0)
 assert.deepEqual(await page.evaluate(()=>window.__qa016Dirty),[],'Failure must not clear dirty state')
 await page.evaluate(()=>{window.__qa016SaveOk=true})
 await save.click()
 await page.locator('.field-feedback-success').waitFor()
 assert.equal(await page.locator('.field-feedback-error').count(),0)
 assert.deepEqual(await page.evaluate(()=>window.__qa016Dirty),[false])
 await page.screenshot({path:`${folder}/${screen}-${mode}-${width}.png`,fullPage:true});results.push({width,mode,screen,failure:'alert, no success and dirty retained',retry:'success and dirty cleared',result:'PASS browser isolated persistence'})
 await page.close()
}await writeFile(folder+'/results.json',JSON.stringify(results,null,2));console.log('PASS settings failure/success feedback 12 variants')}finally{await browser.close()}
