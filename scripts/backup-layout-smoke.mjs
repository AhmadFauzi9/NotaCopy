import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
const folder='artifacts/backup-layout';await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{
 for(const width of [320,399,768,1440])for(const mode of ['light','dark']){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});page.setDefaultTimeout(12000)
  await page.addInitScript(mode=>localStorage.setItem('notacopy-demo-theme-v1',mode==='dark'?'Gelap':'Terang'),mode)
  await page.goto((process.env.NOTACOPY_QA_ORIGIN??'http://localhost:5173')+'/backup')
  await page.locator('.backup-settings').waitFor()
  await page.evaluate(async()=>{
   const f=await import('/scripts/backup-layout-fixture.ts'),host=document.createElement('div');host.id='layout-qa';host.className='backup-settings';host.style.cssText='padding:12px;max-width:1100px;margin:auto'
   document.querySelector('.main-area main').replaceChildren(host);window.__deleted=[]
   const names=['NotaCopy_2026-12-30_06-20.notacopy','NamaBackupTanpaSpasiYangSangatPanjangUntukMengujiPemotonganNamaDanTombolYangTidakBolehBertabrakan_2026-12-30.sqlite']
   const adapters=['Android','Windows'].map(()=>{const adapter=f.createAndroidDrivePreview();return {...adapter,connect:async()=>{await adapter.connect();return adapter.status()},history:async()=>({files:names.map((name,i)=>({id:'isolated-'+i,name,size:'335872',createdTime:'2026-12-30T00:20:00Z',verified:true}))})}})
   f.createRoot(host).render(f.createElement('div',null,
    f.createElement('section',{className:'backup-history-section',id:'local-qa'},f.createElement('h3',null,'Riwayat lokal'),f.createElement(f.LocalBackupHistory,{items:names.map((name,i)=>({name,path:'isolated-'+i,bytes:328*1024,modifiedAtUnix:1798590000,automatic:false,safety:false,valid:i===0})),busy:false,onRestore:item=>window.__restored=item.path,onReload:()=>{},onDelete:item=>window.__deleted.push(item.name)})),
    ...adapters.map((adapter,i)=>f.createElement(f.NativeDriveBackupPanel,{key:i,platform:i===0?'Android':'Windows',adapter,preview:true}))))
  })
  const panels=page.locator('.native-drive-panel');await panels.first().waitFor()
  for(const panel of await panels.all())await panel.getByRole('button',{name:'Hubungkan Akun Google',exact:true}).click()
  await page.locator('.native-drive-row').nth(3).waitFor()
  const geometry=await page.locator('.backup-history-row').evaluateAll(rows=>rows.map(el=>{
   const r=el.getBoundingClientRect(),d=el.querySelector('.backup-file-details').getBoundingClientRect(),controls=[...el.querySelectorAll('button')].map(e=>e.getBoundingClientRect())
   return {text:el.querySelector('strong').textContent,width:r.width,detailsWidth:d.width,overlap:controls.some(b=>Math.min(b.right,d.right)>Math.max(b.left,d.left)+1&&Math.min(b.bottom,d.bottom)>Math.max(b.top,d.top)+1),inside:controls.every(b=>b.left>=r.left-1&&b.right<=r.right+1),height:r.height}
  }))
  assert.equal(geometry.length,6);assert.ok(geometry.every(r=>!r.overlap&&r.inside&&r.detailsWidth>75),JSON.stringify({width,mode,geometry}))
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await page.locator('#local-qa').getByRole('button',{name:/^Pulihkan backup/}).first().click();assert.equal(await page.evaluate(()=>window.__restored),'isolated-0');assert.ok(await page.locator('#local-qa').getByRole('button',{name:/^Pulihkan backup/}).nth(1).isDisabled());await page.locator('#local-qa').getByRole('button',{name:'Otomatis (0)',exact:true}).click();assert.equal(await page.locator('#local-qa .local-backup-row').count(),0);await page.locator('#local-qa').getByRole('button',{name:'Semua (2)',exact:true}).click();await page.locator('#local-qa').getByRole('button',{name:/^Hapus backup/}).first().click();assert.equal(await page.evaluate(()=>window.__deleted.length),1)
  await page.evaluate(async()=>{const f=await import('/scripts/backup-layout-fixture.ts');for(const i of f.feedbackSnapshot())f.dismissFeedback(i.id)})
  await page.locator('.native-drive-history').first().screenshot({path:`${folder}/drive-${mode}-${width}.png`})
  await page.locator('#local-qa').screenshot({path:`${folder}/local-${mode}-${width}.png`})
  for(const tone of ['info','pending','success','warning','error']){
   await page.evaluate(async tone=>{const f=await import('/scripts/backup-layout-fixture.ts');for(const i of f.feedbackSnapshot())f.dismissFeedback(i.id);const id=f.feedback[tone]('Informasi pengujian tampilan feedback.');f.pauseFeedback(id)
    let under=document.querySelector('#underlay-qa');if(!under){under=document.createElement('div');under.id='underlay-qa';under.style.cssText='position:fixed;inset:0;z-index:159;pointer-events:none';document.body.append(under)}under.style.background='rgb(255,0,0)'
   },tone)
   const toast=page.locator('.app-feedback');await toast.waitFor();const box=await toast.boundingBox();const clip={x:Math.floor(box.x+box.width/2),y:Math.floor(box.y+box.height-6),width:3,height:3}
   const red=await page.screenshot({clip});await page.locator('#underlay-qa').evaluate(e=>e.style.background='rgb(0,255,0)');const green=await page.screenshot({clip});assert.ok(red.equals(green),`Transparent toast ${tone} ${mode} ${width}`)
   await page.locator('#underlay-qa').evaluate(e=>e.style.background='transparent')
   if(tone==='info')await toast.screenshot({path:`${folder}/feedback-${mode}-${width}.png`})
  }
  results.push({width,mode,rows:geometry.length,feedbackTones:5,result:'PASS browser isolated adapters; native NOT VERIFIED'});await page.close()
 }
 await writeFile(folder+'/results.json',JSON.stringify(results,null,2));console.log('PASS 8 viewport/theme combinations, 48 backup rows, 40 opaque feedback cases')
}finally{await browser.close()}
