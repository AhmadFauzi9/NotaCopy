import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {inspectActions} from './action-audit-inspect.mjs'
const folder='artifacts/action-system-v3',results=[]
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
function validate(records,width,label){
 for(const r of records){assert.equal(r.transparent,false,JSON.stringify({label,r}));assert.ok(r.textContrast>=4.5,JSON.stringify({label,r}));assert.ok(r.surfaceDistance>=25,JSON.stringify({label,r}));assert.ok(r.surfaceContrast>=3||r.borderContrast>=3,JSON.stringify({label,r}));if(width<1024){assert.ok(r.rect.height>=47.9&&r.rect.width>=47.9,JSON.stringify({label,r}))}}
}
try{for(const width of [320,399,768,1440])for(const theme of ['light','dark']){
 const page=await browser.newPage({viewport:{width,height:1000},hasTouch:width<1024});page.setDefaultTimeout(12000)
 await page.goto('http://localhost:5173/');await page.locator('.dashboard').waitFor()
 await page.evaluate(async theme=>{
  const f=await import('/scripts/action-system-v3-fixture.ts'),h=f.createElement
  document.getElementById('root').style.display='none';document.documentElement.dataset.theme=theme
  const host=document.createElement('section');host.id='action-gallery';host.style.cssText='padding:16px;background:var(--nc-surface,#fff);min-height:100vh';document.body.append(host)
  function Gallery(){const [choice,setChoice]=f.useState('a');return h('div',{style:{display:'flex',flexWrap:'wrap',gap:12}},...['save','payment','document','edit','information','history','share','neutral','destructive'].flatMap(intent=>[h(f.Button,{key:intent,id:'qa-'+intent,intent},intent),h(f.Button,{key:intent+'disabled',intent,disabled:true},intent+' nonaktif')]),h(f.Button,{id:'qa-loading',intent:'save','aria-busy':true,disabled:true},'Menyimpan...'),h(f.Button,{id:'qa-primary',intent:'save',emphasis:'primary'},'Simpan'),h(f.AppSelect,{'aria-label':'Pilihan QA',value:choice,onChange:e=>setChoice(e.target.value)},h('option',{value:'a'},'Pilihan A'),h('option',{value:'b'},'Pilihan B')))}
  f.createRoot(host).render(h(Gallery))
 },theme)
 await page.locator('#qa-save').waitFor()
 for(const state of ['normal','hover','pressed','focus']){
  const target=page.locator('#qa-document');await target.scrollIntoViewIfNeeded()
  if(state==='hover')await target.hover()
  if(state==='pressed'){await target.hover();await page.mouse.down()}
  if(state==='focus'){await target.focus();await page.keyboard.press('Tab');await target.focus()}
  const records=await page.evaluate(inspectActions);validate(records,width,state)
  if(state==='pressed')await page.mouse.up()
  if(state==='focus'){
   const focus=await target.evaluate(e=>({visible:e.matches(':focus-visible'),width:parseFloat(getComputedStyle(e).outlineWidth),style:getComputedStyle(e).outlineStyle,color:getComputedStyle(e).outlineColor}))
   assert.ok(focus.visible&&focus.width>=3&&focus.style==='solid',JSON.stringify(focus))
   assert.ok(records.find(r=>r.label==='document').focusContrast>=3)
  }
  results.push({width,theme,state,records,result:'PASS computed/composited browser'})
 }
 await page.getByRole('combobox',{name:'Pilihan QA'}).click();await page.getByRole('listbox').waitFor();const options=await page.evaluate(inspectActions);validate(options,width,'options');await page.getByRole('option',{name:'Pilihan B',exact:true}).click();assert.match(await page.getByRole('combobox').innerText(),/Pilihan B/)
 await page.screenshot({path:`${folder}/controls-${theme}-${width}.png`,fullPage:true});await page.close();console.log('PASS controls '+width+'/'+theme)
}await writeFile(folder+'/control-states.json',JSON.stringify(results,null,2));console.log('PASS '+results.length+' state groups +8 option panels')}finally{await browser.close()}
