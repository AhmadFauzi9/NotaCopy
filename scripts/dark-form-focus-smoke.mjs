import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {routes} from './theme-qa/pages.mjs'
const folder='artifacts/dark-form-focus';await mkdir(folder,{recursive:true})
const checkpoint='src-tauri/target/focus-before-2026-12-29/'
const entry=await readFile(checkpoint+'src__styles__theme.css','utf8')
let oldCss=''
for(const match of entry.matchAll(/@import '\.\/theme\/([^']+)';/g)){
 const file=match[1],saved=file==='tokens.css'||file==='controls.css'
 oldCss+=await readFile(saved?checkpoint+'src__styles__theme__'+file:'src/styles/theme/'+file,'utf8')
}
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
const quiet=async page=>{await page.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))}
const themeText=page=>page.evaluate(()=>[...document.querySelectorAll('style[data-vite-dev-id]')].find(e=>e.dataset.viteDevId.replaceAll('\\','/').endsWith('/src/styles/theme.css')).textContent)
const setThemeText=(page,text)=>page.evaluate(text=>{[...document.querySelectorAll('style[data-vite-dev-id]')].find(e=>e.dataset.viteDevId.replaceAll('\\','/').endsWith('/src/styles/theme.css')).textContent=text},text)
const style=locator=>locator.evaluate(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return{rect:[r.x,r.y,r.width,r.height],font:s.font,color:s.color,bg:s.backgroundColor,border:s.borderTopColor,borderWidth:s.borderWidth,radius:s.borderRadius,outline:s.outlineStyle,outlineWidth:s.outlineWidth,outlineColor:s.outlineColor,shadow:s.boxShadow}})
try{for(const width of [399,1440])for(const mode of ['light','dark']){
 const p=await browser.newPage({viewport:{width,height:1000}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(mode=>localStorage.setItem('notacopy-demo-theme-v1',mode==='dark'?'Gelap':'Terang'),mode);await p.goto('http://localhost:5173/kalkulator');await p.waitForFunction(mode=>document.documentElement.dataset.theme===mode,mode)
 await p.evaluate(async()=>{const f=await import('/scripts/theme-qa/fixture.ts'),h=f.createElement;document.getElementById('root').style.display='none';const host=document.createElement('main');host.id='focus-gallery';host.style.cssText='padding:16px;max-width:700px;margin:auto;display:grid;gap:16px;background:var(--nc-surface);color:var(--nc-text)';document.body.append(host);const ids=['text','number','email','tel','password','search','url','date','datetime-local','time'];const nodes=ids.map(type=>h('label',{key:type,className:'field'},h('span',{},type),h('input',{id:'qa-'+type,type,defaultValue:type==='number'?'0':undefined})));nodes.push(h('label',{key:'textarea',className:'field'},h('span',{},'Catatan'),h('textarea',{id:'qa-textarea',defaultValue:'Catatan'})),h('label',{key:'native',className:'field'},h('span',{},'Native select'),h('select',{id:'qa-select'},h('option',{},'Tunai'))),h(f.ChoiceSelect,{key:'choice',label:'Ukuran QA',value:'a4',options:[{value:'a4',label:'A4 (210 x 297 mm)'}],onValueChange:()=>{}}),h('label',{key:'invalid',className:'field'},h('span',{},'Invalid'),h('input',{id:'qa-invalid','aria-invalid':true})),h('label',{key:'disabled',className:'field'},h('span',{},'Disabled'),h('input',{id:'qa-disabled',disabled:true})));for(const name of ['manager-search','service-search-control','search-field','checkout-customer-search','input-with-icon','service-search'])nodes.push(h('label',{key:name,className:name,id:'wrap-'+name},h('span',{},'?'),h('input',{id:'qa-'+name})));nodes.push(h('label',{key:'period',className:'period-select',id:'wrap-period'},h('span',{},'Periode'),h(f.ChoiceSelect,{label:'Periode QA',value:'today',options:[{value:'today',label:'Hari ini'}],onValueChange:()=>{}})),h('div',{key:'panel',className:'payments-search',id:'qa-panel'},h('label',{className:'field'},h('span',{},'Cari'),h('input',{id:'qa-panel-input'}))),h('label',{key:'invalid-wrap',className:'service-search-control',id:'qa-invalid-wrap'},h('input',{id:'qa-invalid-child','aria-invalid':true})));f.createRoot(host).render(h('div',{style:{display:'grid',gap:16}},...nodes))})
 await p.locator('#qa-number').waitFor();await quiet(p);const currentCss=await themeText(p)
 const controls=p.locator('#focus-gallery input:not(:disabled),#focus-gallery textarea,#focus-gallery select,#focus-gallery button[role="combobox"]')
 for(const field of await controls.all()){
  await field.focus();const current=await style(field),id=await field.getAttribute('id')??await field.getAttribute('aria-label')
  await setThemeText(p,oldCss);const before=await style(field);await setThemeText(p,currentCss)
  assert.deepEqual(current.rect,before.rect,'No layout shift '+id);assert.equal(current.font,before.font)
  if(mode==='light')assert.deepEqual(current,before,'Light focus unchanged '+id)
  else if(id==='qa-invalid') {assert.equal(current.border,'rgb(146, 90, 103)');assert.ok(current.shadow.includes('248, 113, 113'));assert.equal(current.outline,'none')}
  else if(id==='qa-invalid-child') {assert.equal(current.shadow,'none');assert.ok((await style(p.locator('#qa-invalid-wrap'))).shadow.includes('248, 113, 113'))}
  else if(id?.startsWith('qa-manager')||id?.startsWith('qa-service')||['qa-search-field','qa-checkout-customer-search','qa-input-with-icon','Periode QA'].includes(id)) {assert.equal(current.shadow,'none','Nested input has no second halo '+id)}
  else {assert.equal(current.border,'rgb(96, 165, 250)',id);assert.ok(current.shadow.includes('59, 130, 246'),id);assert.equal(current.outline,'none',id)}
 }
 if(mode==='dark'){for(const name of ['manager-search','service-search-control','search-field','checkout-customer-search','input-with-icon','service-search']){await p.locator('#qa-'+name).focus();const s=await style(p.locator('#wrap-'+name));assert.equal(s.border,'rgb(96, 165, 250)',name);assert.ok(s.shadow.includes('59, 130, 246'),name)}await p.locator('#qa-panel-input').focus();assert.equal((await style(p.locator('#qa-panel'))).shadow,'none','Whole filter panel must not gain a focus ring')}
 await p.locator('#qa-number').focus();await p.locator('#qa-number').screenshot({path:`${folder}/${mode}-${width}-number.png`});const box=await p.locator('#qa-number').boundingBox(),scroll=await p.evaluate(()=>scrollY);await p.screenshot({path:`${folder}/${mode}-${width}-number-halo.png`,clip:{x:Math.max(0,box.x-6),y:box.y+scroll-6,width:box.width+12,height:box.height+12}});await p.locator('#focus-gallery').screenshot({path:`${folder}/${mode}-${width}-gallery.png`});assert.deepEqual(errors,[]);results.push({mode,width,controls:await controls.count(),result:'PASS'});await p.close()
 console.log('PASS focus controls',mode,width)
}
if(!process.env.FOCUS_GALLERY_ONLY)for(const width of [399,1440]){
 const p=await browser.newPage({viewport:{width,height:1000}});await p.addInitScript(()=>localStorage.setItem('notacopy-demo-theme-v1','Gelap'))
 let focused=0
 for(const route of routes){await p.goto('http://localhost:5173'+route);await p.waitForFunction(()=>document.documentElement.dataset.theme==='dark'&&document.querySelector('.shop strong')?.textContent==='Salinan Kita');await quiet(p);const controls=p.locator('main input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not(:disabled):visible,main textarea:visible,main button.choice-select-trigger:not(:disabled):visible');for(const field of await controls.all()){await field.focus();const s=await style(field);assert.equal(s.outline,'none',route);assert.ok(!s.shadow.includes('216, 231, 255'),'No light halo '+route);focused++}assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,route)}
 results.push({mode:'dark',width,routes:routes.length,focused,result:'PASS'});await p.close();console.log('PASS focus routes',width,focused)
}
}finally{await browser.close()}
await writeFile(folder+(process.env.FOCUS_GALLERY_ONLY?'/gallery-results.json':'/results.json'),JSON.stringify(results,null,2))
