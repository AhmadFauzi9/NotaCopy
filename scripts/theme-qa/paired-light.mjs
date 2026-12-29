import {chromium} from 'playwright'
import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {routes} from './pages.mjs'
const oldTheme=await readFile('src/styles/theme/tokens.css','utf8')+'\n'+await readFile('src-tauri/target/dark-theme-before-2026-12-29/src/styles/theme.css','utf8')
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),issues=[]
async function fingerprint(page){return await page.evaluate(()=>{
   const root=document.querySelector('.app-shell'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),cache={}
   const rgba=c=>{if(cache[c])return cache[c];ctx.clearRect(0,0,1,1);ctx.fillStyle=c;ctx.fillRect(0,0,1,1);return cache[c]=[...ctx.getImageData(0,0,1,1).data]}
   const key=e=>e===root?'root':key(e.parentElement)+'/'+e.tagName+':'+[...e.parentElement.children].indexOf(e)
   return [...root.querySelectorAll('*')].filter(e=>e instanceof HTMLElement&&e.getBoundingClientRect().width&&e.getBoundingClientRect().height).map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return{key:key(e),rect:[r.x,r.y,r.width,r.height].map(n=>Math.round(n*100)/100),font:[s.fontSize,s.fontFamily,s.fontWeight,s.lineHeight],color:rgba(s.color),bg:rgba(s.backgroundColor),border:rgba(s.borderTopColor),borderWidth:s.borderTopWidth,radius:s.borderRadius}})
  })}
try{for(const width of [399,1440]){const page=await browser.newPage({viewport:{width,height:1000}});await page.addInitScript(()=>localStorage.setItem('notacopy-demo-theme-v1','Terang'));await page.clock.setFixedTime(new Date('2026-12-29T08:00:00Z'));for(const route of routes){
await page.goto('http://localhost:5173'+route);await page.waitForFunction(()=>document.documentElement.dataset.theme==='light'&&document.querySelector('.shop strong')?.textContent==='Salinan Kita');await page.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));const current=await fingerprint(page);
await page.evaluate(oldTheme=>{for(const e of document.querySelectorAll('style[data-vite-dev-id]')){const id=e.getAttribute('data-vite-dev-id').replaceAll('\\','/');if(id.includes('/src/styles/theme/')&&!id.endsWith('/tokens.css')&&!id.endsWith('/tailwind.css'))e.remove();else if(id.endsWith('/src/styles/theme.css'))e.textContent=oldTheme}},oldTheme);await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));const previous=await fingerprint(page);if(JSON.stringify(current)!==JSON.stringify(previous))issues.push({width,route,sample:current.filter((x,i)=>JSON.stringify(x)!==JSON.stringify(previous[i])).slice(0,2).map(x=>({current:x,previous:previous.find(y=>y.key===x.key)}))});
}await page.close();console.log('PASS paired light',width)}}finally{await browser.close()}
await writeFile('artifacts/dark-theme/paired-light-results.json',JSON.stringify({comparisons:32,issues},null,2));assert.deepEqual(issues,[])
