import {chromium}from'playwright'
import {mkdir,writeFile}from'node:fs/promises'
import {routes,slug}from'./pages.mjs'
export async function audit(page,scope='body'){return page.evaluate(scope=>{
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),cache={}
 const color=value=>{if(cache[value])return cache[value];ctx.clearRect(0,0,1,1);ctx.fillStyle=value;ctx.fillRect(0,0,1,1);return cache[value]=[...ctx.getImageData(0,0,1,1).data].map((n,i)=>i===3?n/255:n)}
 const mix=(a,b)=>{const t=a[3];return [a[0]*t+b[0]*(1-t),a[1]*t+b[1]*(1-t),a[2]*t+b[2]*(1-t),1]}
 const luminance=c=>c.slice(0,3).map(n=>{const v=n/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
 const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
 const visible=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>2&&r.height>2&&s.visibility!=='hidden'&&s.display!=='none'&&Number(s.opacity)>0&&!e.closest('[aria-hidden="true"]')}
 const background=e=>{let result=color(getComputedStyle(document.documentElement).backgroundColor);const parents=[];for(let n=e;n;n=n.parentElement)parents.push(n);for(const n of parents.reverse())result=mix(color(getComputedStyle(n).backgroundColor),result);return result}
 const issues=[],bright=[],seen=new Set()
 const root=document.querySelector(scope)
 if(!root)throw new Error('Audit scope not found: '+scope)
 const nodes=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 while(nodes.nextNode()){
  const node=nodes.currentNode,e=node.parentElement,text=node.textContent.trim()
  if(!text||!e||!visible(e)||e.closest('svg,.receipt-print-root,.receipt-preview-frame,[disabled]'))continue
  const s=getComputedStyle(e),size=parseFloat(s.fontSize);if(size<1)continue
  const key=e.tagName+'.'+e.className+'|'+text;if(seen.has(key))continue;seen.add(key)
  let alpha=1;for(let n=e;n;n=n.parentElement)alpha*=Number(getComputedStyle(n).opacity)
  const fg=[...color(s.color)],bg=background(e);fg[3]*=alpha;const value=ratio(mix(fg,bg),bg),minimum=size>=24||(size>=18.66&&Number(s.fontWeight)>=700)?3:4.5
  if(value<minimum-.04)issues.push({element:e.tagName,classes:String(e.className),text:text.slice(0,95),ratio:+value.toFixed(2),minimum,fg:s.color,bg:bg.slice(0,3).map(Math.round),opacity:alpha})
 }
 for(const e of root.querySelectorAll('*')){
  if(!(e instanceof HTMLElement)||!visible(e)||e.closest('.receipt-print-root,.receipt-preview-frame,.navbar-theme-thumb'))continue
  const r=e.getBoundingClientRect(),s=getComputedStyle(e),bg=color(s.backgroundColor)
  if(r.width*r.height>150&&bg[3]>.5&&luminance(bg)>.25)bright.push({classes:e.className,tag:e.tagName,bg:s.backgroundColor,text:e.textContent.trim().slice(0,45)})
 }
 return{issues,bright,overflow:document.documentElement.scrollWidth>innerWidth+1}
},scope)}
if(process.argv[1].replaceAll('\\','/').endsWith('/audit.mjs')){
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
 await mkdir('artifacts/dark-theme/audit',{recursive:true})
 try{for(const width of [399,1440]){
  const page=await browser.newPage({viewport:{width,height:1000}})
  await page.addInitScript(()=>localStorage.setItem('notacopy-demo-theme-v1','Gelap'))
  for(const route of routes){await page.goto('http://localhost:5173'+route);await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark'&&document.querySelector('.shop strong')?.textContent==='Salinan Kita');await page.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));const result=await audit(page);results.push({width,route,...result});if(['/','/kalkulator','/transaksi','/pengaturan?bagian=services'].includes(route))await page.screenshot({path:'artifacts/dark-theme/audit/'+width+'-'+slug(route)+'.png',fullPage:true})}
  await page.close();console.log('Audit',width)
 }}finally{await browser.close()}
 await writeFile('artifacts/dark-theme/audit/results.json',JSON.stringify(results,null,2));const unique=[...new Map(results.flatMap(r=>r.issues.map(i=>[i.classes+'|'+i.text,{...i,route:r.route}]))).values()],bright=[...new Map(results.flatMap(r=>r.bright.map(i=>[i.classes+'|'+i.tag,i]))).values()];console.log('Contrast',unique.length,unique.slice(0,40));console.log('Bright',bright.length,bright.slice(0,30))
}
