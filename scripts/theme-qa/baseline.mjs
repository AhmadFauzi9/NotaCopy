import {chromium} from 'playwright'
import {mkdir,writeFile,access} from 'node:fs/promises'
import {routes,slug} from './pages.mjs'
await access('artifacts/dark-theme/before/light-399.json').then(()=>{throw Error('Baseline sudah ada; dilarang menimpa bukti awal')},()=>{})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
await mkdir('artifacts/dark-theme/before',{recursive:true})
try{for(const width of [399,1440])for(const mode of ['light','dark']){
 const page=await browser.newPage({viewport:{width,height:1000}})
 await page.clock.setFixedTime(new Date('2026-12-29T08:00:00Z'))
 await page.addInitScript(mode=>localStorage.setItem('notacopy-demo-theme-v1',mode==='dark'?'Gelap':'Terang'),mode)
 const results={}
 for(const route of routes){
  await page.goto('http://localhost:5173'+route);await page.waitForFunction(mode=>document.documentElement.dataset.theme===mode&&document.querySelector('.shop strong')?.textContent==='Salinan Kita',mode)
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  results[route]=await page.evaluate(()=>{
   const root=document.querySelector('.app-shell'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),cache={}
   const rgba=c=>{if(cache[c])return cache[c];ctx.clearRect(0,0,1,1);ctx.fillStyle=c;ctx.fillRect(0,0,1,1);return cache[c]=[...ctx.getImageData(0,0,1,1).data]}
   const key=e=>e===root?'root':key(e.parentElement)+'/'+e.tagName+':'+[...e.parentElement.children].indexOf(e)
   return [...root.querySelectorAll('*')].filter(e=>e instanceof HTMLElement&&e.getBoundingClientRect().width&&e.getBoundingClientRect().height).map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return{key:key(e),rect:[r.x,r.y,r.width,r.height].map(n=>Math.round(n*100)/100),font:[s.fontSize,s.fontFamily,s.fontWeight,s.lineHeight],color:rgba(s.color),bg:rgba(s.backgroundColor),border:rgba(s.borderTopColor),borderWidth:s.borderTopWidth,radius:s.borderRadius}})
  })
  if(['/','/buat-nota','/transaksi','/pengaturan?bagian=receipt','/pengaturan?bagian=services'].includes(route))await page.screenshot({path:'artifacts/dark-theme/before/'+mode+'-'+width+'-'+slug(route)+'.png',fullPage:true})
 }
 await writeFile('artifacts/dark-theme/before/'+mode+'-'+width+'.json',JSON.stringify(results));await page.close();console.log('Baseline',mode,width,routes.length+' routes')
}}finally{await browser.close()}
