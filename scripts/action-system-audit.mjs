import {inspectActions} from './action-audit-inspect.mjs'
import {chromium} from 'playwright'
import {mkdir,readFile,writeFile,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {routes,slug} from './theme-qa/pages.mjs'
const phase=process.argv.includes('--before')?'before':'after',folder='artifacts/action-system-v3'
await mkdir(folder,{recursive:true})
async function files(path){return(await Promise.all((await readdir(path,{withFileTypes:true})).filter(e=>!['target','node_modules','.git','.gradle','build'].includes(e.name)).map(e=>e.isDirectory()?files(path+'/'+e.name):[path+'/'+e.name]))).flat()}
const source=[]
for(const file of (await files('src')).filter(f=>f.endsWith('.tsx'))){const text=await readFile(file,'utf8');for(const m of text.matchAll(/<(button|Button|NavLink|Link|summary)\b/g)){const start=m.index,end=text.indexOf('\n',start);source.push({file,line:text.slice(0,start).split('\n').length,type:m[1],source:text.slice(start,end<0?undefined:end).slice(0,1800)})}}
await writeFile(`${folder}/${phase}-source-inventory.json`,JSON.stringify(source,null,2))
if(phase==='before'){
 const native=[];for(const file of(await files('src-tauri')).filter(f=>!f.includes('/gen/android/app/src/main/assets/')&&!f.includes('/jniLibs/')&&!f.endsWith('.log'))){const bytes=await readFile(file);native.push({file,sha256:createHash('sha256').update(bytes).digest('hex')})}
 await writeFile(folder+'/native-before.json',JSON.stringify(native,null,2))
}
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]

try{
 for(const width of [320,399,768,1440])for(const theme of ['light','dark']){
  const page=await browser.newPage({viewport:{width,height:1000},hasTouch:width<1024});page.setDefaultTimeout(30000);page.setDefaultNavigationTimeout(60000)
  await page.addInitScript(theme=>localStorage.setItem('notacopy-demo-theme-v1',theme==='dark'?'Gelap':'Terang'),theme)
  for(const route of [...routes,'/pengaturan','/layanan','/template','/backup','/lisensi','/pengaturan/profil','/tidak-ada']){
   await page.goto('http://localhost:5173'+route,{waitUntil:'domcontentloaded'});await page.locator('.main-area main').first().waitFor();await page.evaluate(()=>document.fonts.ready)
   // Ukur state normal sesudah tema provider dan transisi kartu selesai,
   // bukan warna perantara ketika halaman baru diinisialisasi.
   await page.waitForFunction(theme=>document.documentElement.dataset.theme===theme,theme)
   await page.waitForTimeout(300)
   const actions=await page.evaluate(inspectActions)
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)
   const multiplePrimaryGroups=await page.evaluate(()=>[...document.querySelectorAll('.invoice-actions,.invoice-entry-actions,.modal-action-grid,.app-message-actions,.action-group,.transaction-direct-actions,.pricing-range-dialog-actions,.smart-action-buttons')].filter(group=>[...group.querySelectorAll('[data-emphasis="primary"]')].filter(button=>button.getClientRects().length&&!button.matches(':disabled')).length>1).map(group=>group.className))
   if(phase==='after'){
    assert.equal(overflow,false,route+'/'+width+'/'+theme)
    assert.deepEqual(multiplePrimaryGroups,[],route+'/'+width+'/'+theme)
    for(const a of actions){const info=JSON.stringify({route,width,theme,a});assert.equal(a.transparent,false,info);assert.ok(a.textContrast>=4.5,info);assert.ok(a.surfaceDistance>=25,info);assert.ok(a.surfaceContrast>=3||a.borderContrast>=3,info);for(const icon of a.icons??[])assert.ok(icon.contrast>=3,info);if(width<1024)assert.ok(a.rect.width>=47.9&&a.rect.height>=47.9,info)}
   }
   results.push({route,width,theme,actions,overflow,multiplePrimaryGroups})
   if(!process.env.ACTION_V3_NO_SCREENSHOTS&&[399,1440].includes(width))await page.screenshot({path:`${folder}/${phase}-${slug(route)}-${theme}-${width}.png`})
  }
  await writeFile(`${folder}/${phase}-runtime.json`,JSON.stringify(results,null,2));console.log(`${phase}: ${width}/${theme} ${results.length} screens`);await page.close()
 }
 console.log(JSON.stringify({phase,screens:results.length,controls:results.reduce((n,r)=>n+r.actions.length,0),transparent:results.flatMap(r=>r.actions).filter(a=>a.transparent).length,lowText:results.flatMap(r=>r.actions).filter(a=>a.textContrast<4.5).length}))
}finally{await browser.close()}
