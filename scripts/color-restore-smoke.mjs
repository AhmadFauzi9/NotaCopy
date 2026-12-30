import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {inspectActions} from './action-audit-inspect.mjs'
import {routes,slug} from './theme-qa/pages.mjs'

const folder='artifacts/color-restored',origin='http://localhost:5174'
await mkdir(folder,{recursive:true})
const before=JSON.parse(await readFile('artifacts/action-system-v3/before-runtime.json','utf8'))
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try {
 for(const width of [320,399,768,1440])for(const theme of ['light','dark']){
  const page=await browser.newPage({viewport:{width,height:1000},hasTouch:width<1024})
  await page.addInitScript(theme=>localStorage.setItem('notacopy-demo-theme-v1',theme==='dark'?'Gelap':'Terang'),theme)
  for(const route of routes){
   await page.goto(origin+route,{waitUntil:'domcontentloaded'})
   await page.locator('.main-area main').first().waitFor()
   await page.waitForFunction(theme=>document.documentElement.dataset.theme===theme,theme)
   await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'})
   await page.mouse.move(0,0)
   const actions=await page.evaluate(inspectActions)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`${route}/${width}/${theme}: overflow`)
   const baseline=before.find(row=>row.route===route&&row.width===width&&row.theme===theme)
   let matched=0
   const baselineDifferences=[]
   assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--act-neutral-bg').trim()),'','Palet V3 harus dihapus')
   // Catat kecocokan navigasi dan kontrol existing dengan baseline.
   // Perbedaan transisi/hover historis dilaporkan, bukan disamarkan.
   for(const action of actions.filter(a=>/nav-item|mobile-menu|navbar-theme|carousel-arrow|service-carousel-nav|bottom-create/.test(a.classes))){
    const old=baseline?.actions.find(a=>a.label===action.label&&a.classes===action.classes)
    if(!old)continue
    if(action.background!==old.background||JSON.stringify(action.effectiveBackground)!==JSON.stringify(old.effectiveBackground)||(old.text.startsWith('rgb')&&action.text!==old.text)){
     baselineDifferences.push({label:action.label,before:{background:old.background,text:old.text},after:{background:action.background,text:action.text}})
     continue
    }
    // Baseline sesekali menangkap teks saat transisi CSS (oklab).
    // Bandingkan RGB yang stabil; screenshot menyimpan tampilan utuh.
    matched++
   }
   results.push({route,width,theme,matchedBaselineColors:matched,baselineDifferences,overflow:false,actions})
   if([399,1440].includes(width))await page.screenshot({path:`${folder}/${slug(route)}-${theme}-${width}.png`})
  }
  await page.close()
 }
 await writeFile(folder+'/results.json',JSON.stringify(results,null,2))
 const cards=results.filter(r=>[399,1440].includes(r.width)).map(r=>`<figure><figcaption>${r.route} · ${r.theme} · ${r.width}px</figcaption><a href="${slug(r.route)}-${r.theme}-${r.width}.png"><img loading="lazy" src="${slug(r.route)}-${r.theme}-${r.width}.png" alt="${r.route} ${r.theme} ${r.width}px"></a></figure>`).join('')
 await writeFile(folder+'/review.html',`<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NotaCopy — warna dikembalikan</title><style>body{margin:24px;font:16px system-ui;background:#f6f8fb;color:#17243b}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px}figure{margin:0;background:white;border:1px solid #cbd5e1;border-radius:12px;padding:12px}figcaption{margin-bottom:12px}img{width:100%;height:auto;max-height:900px;object-fit:contain;object-position:top}</style><h1>Warna tema sebelumnya</h1><p>Pilihan tindakan dan layout V3 dipertahankan. Tinjauan browser, bukan pengujian perangkat nyata.</p><p><a href="/transaksi">Buka aplikasi</a></p><main>${cards}</main></html>`)
 console.log(`PASS ${results.length} layar tanpa palet V3/overflow; ${results.reduce((n,r)=>n+r.matchedBaselineColors,0)} warna cocok baseline; ${results.reduce((n,r)=>n+r.baselineDifferences.length,0)} perbedaan baseline untuk ditinjau`)
}finally{await browser.close()}
