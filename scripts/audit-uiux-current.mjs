import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import crypto from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {chromium} from 'playwright'

const output='docs/testing/uiux-current-2026-12-31'
fs.mkdirSync(output,{recursive:true})
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name).replaceAll('\\','/')])
const files=walk('src').filter(p=>/\.(tsx?|css)$/.test(p))
const inventory=files.map(file=>{
 const source=fs.readFileSync(file,'utf8')
 return {file,sha256:crypto.createHash('sha256').update(source).digest('hex'),lines:source.split('\n').length,
  controls:[...source.matchAll(/<(button|Button|input|NumberInput|textarea|select|AppSelect|ChoiceSelect|summary|Disclosure|ActionMenu|ModalBackdrop|DialogBackdrop|NavLink|Link)\b/g)].reduce((a,m)=>(a[m[1]]=(a[m[1]]??0)+1,a),{}),
  states:[...new Set(source.match(/:hover|:active|:focus-visible|:focus-within|:focus|:disabled|aria-pressed|aria-selected|aria-expanded|aria-busy|aria-invalid|aria-checked|prefers-reduced-motion/g)??[])]}
})
const commit=spawnSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).stdout.trim()
fs.writeFileSync(`${output}/source-inventory.json`,JSON.stringify({at:new Date().toISOString(),commit,files:inventory},null,2))
const routes=[['dashboard','/'],['calculator','/kalkulator'],['invoice','/buat-nota'],['transactions','/transaksi'],['receivables','/transaksi?tab=piutang'],['paid','/transaksi?tab=paid'],['draft','/transaksi?tab=draft'],['trash','/transaksi?tab=trash'],['orders','/pesanan'],['orders-all','/pesanan?tab=Semua'],['orders-ready','/pesanan?tab=Selesai'],['orders-collected','/pesanan?tab=Diambil'],['orders-cancelled','/pesanan?tab=Batal'],['reports','/laporan'],['settings','/pengaturan'],...['profile','services','paper','customers','receipt','printer','backup','license','about'].map(id=>[`settings-${id}`,`/pengaturan?bagian=${id}`]),['services-direct','/layanan'],['template-direct','/template'],['profile-direct','/pengaturan/profil'],['backup-direct','/backup'],['license-direct','/lisensi'],['legacy-payments','/pembayaran'],['missing','/halaman-tidak-ada']]
const root=path.resolve('dist')
const server=http.createServer((req,res)=>{let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403);res.end();return}if(!fs.existsSync(file)||!fs.statSync(file).isFile())file=path.join(root,'index.html');res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2'}[path.extname(file)]??'application/octet-stream'));fs.createReadStream(file).pipe(res)})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const browser=await chromium.launch({channel:'msedge',headless:true})
const results=[],errors=[]
try{
 for(const width of [320,399,768,1440])for(const dark of [false,true]){
  const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage()
  page.on('pageerror',e=>errors.push({width,dark,message:e.message}))
  for(const [name,route]of routes){
   try{
    await page.goto(`http://127.0.0.1:${server.address().port}${route}`)
    const toggle=page.getByRole('switch',{name:'Tema gelap',exact:true})
    await toggle.waitFor();await page.waitForFunction(()=>!document.querySelector('[aria-label="Tema gelap"]')?.disabled)
    if((await toggle.getAttribute('aria-checked')==='true')!==dark){await toggle.click();await page.waitForFunction(()=>!document.querySelector('[aria-label="Tema gelap"]')?.disabled)}
    await page.locator('.app-shell main').first().waitFor()
    const record=await page.evaluate(()=>{
     const visible=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'}
     const controls=[...document.querySelectorAll('main button,main a[href],main input,main textarea,main summary,main [role="combobox"],main [tabindex="0"]')].filter(visible)
     return {url:location.pathname+location.search,title:document.querySelector('main h1')?.textContent??'',theme:document.documentElement.dataset.theme,scrollWidth:document.documentElement.scrollWidth,width:innerWidth,
      controls:controls.map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {tag:e.tagName,role:e.getAttribute('role'),label:(e.getAttribute('aria-label')??e.textContent??e.getAttribute('placeholder')??'').trim().slice(0,130),class:e.className,disabled:e.matches(':disabled'),selected:e.getAttribute('aria-selected'),pressed:e.getAttribute('aria-pressed'),expanded:e.getAttribute('aria-expanded'),width:r.width,height:r.height,background:s.backgroundColor,color:s.color,border:s.borderColor,radius:s.borderRadius,fontSize:s.fontSize,lineHeight:s.lineHeight,padding:s.padding,outline:s.outline,boxShadow:s.boxShadow}},),
      tokens:Object.fromEntries(['--nc-canvas','--nc-surface','--nc-input','--nc-inset','--nc-text','--nc-action','--nc-focus'].map(k=>[k,getComputedStyle(document.documentElement).getPropertyValue(k).trim()])),
      text:document.querySelector('.app-shell main')?.innerText.slice(0,1800)}
    })
    const samples=[]
    const candidates=page.locator('main button:not(:disabled),main summary,main input:not(:disabled)')
    for(let i=0;i<Math.min(await candidates.count(),12)&&samples.length<2;i++){
     const el=candidates.nth(i);if(!await el.isVisible())continue
     const measure=()=>el.evaluate(e=>{const s=getComputedStyle(e);return {background:s.backgroundColor,color:s.color,border:s.borderColor,outline:s.outline,outlineOffset:s.outlineOffset,boxShadow:s.boxShadow,transform:s.transform,focusVisible:e.matches(':focus-visible')}})
     const label=(await el.getAttribute('aria-label')??await el.innerText().catch(()=>'' )).slice(0,100)
     await page.mouse.move(0,0);await el.evaluate(e=>e.blur());const normal=await measure()
     await el.hover();await page.waitForTimeout(180);const hover=await measure()
     await page.mouse.down();const pressed=await measure();await page.mouse.move(0,0);await page.mouse.up()
     await page.keyboard.press('Tab');await el.focus();const focus=await measure()
     samples.push({label,normal,hover,pressed,focus})
    }
    record.samples=samples;record.name=name;record.requestedRoute=route
    if((width===399&&dark)||(width===1440&&!dark)){await page.mouse.move(0,0);await page.screenshot({path:`${output}/${name}-${width}-${dark?'dark':'light'}.png`,fullPage:false});record.screenshot=`${name}-${width}-${dark?'dark':'light'}.png`}
    results.push(record)
   }catch(e){errors.push({width,dark,route,message:e.message});console.log(JSON.stringify({error:route,width,dark,message:e.message.slice(0,160)}))}
  }
  await context.close();console.log(JSON.stringify({finishedViewport:width,theme:dark?'dark':'light',cases:results.length,errors:errors.length}))
  fs.writeFileSync(`${output}/browser-results.json`,JSON.stringify({at:new Date().toISOString(),commit,routes:routes.length,cases:results,errors,scope:'Isolated browser demo; CSS states sampled, native runtime not exercised'},null,2))
 }
}finally{await browser.close();await new Promise(r=>server.close(r))}
