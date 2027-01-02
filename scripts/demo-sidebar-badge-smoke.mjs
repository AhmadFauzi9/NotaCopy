import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='src-tauri/target/demo-sidebar-badge',rows=[],b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{for(const width of [320,339,360,399,480,768,1024,1440])for(const theme of ['Terang','Gelap']){
 const p=await b.newPage({viewport:{width,height:900}});await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await p.goto('http://localhost:5173/');await p.locator('.topbar').waitFor();await p.evaluate(()=>document.fonts.ready)
 assert.equal(await p.locator('.topbar .demo-pill').count(),0)
 assert.equal(await p.locator('.shop .demo-pill').count(),1)
 assert.equal(await p.locator('.demo-banner').count()>0,true)
 const controls=await p.locator('.topbar-right').evaluate(e=>[...e.children].map(x=>({class:x.className,width:x.getBoundingClientRect().width,height:x.getBoundingClientRect().height})))
 assert.equal(controls.length,3)
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
 await p.screenshot({path:`${out}/${width}-${theme}-header.png`})
 if(width<1024){await p.getByRole('button',{name:'Buka seluruh menu',exact:true}).click();await p.waitForFunction(()=>document.querySelector('.sidebar').getBoundingClientRect().left>=-1)}
 await p.locator('.sidebar .shop .demo-pill').waitFor({state:'visible'})
 await p.screenshot({path:`${out}/${width}-${theme}-sidebar.png`})
 rows.push({width,theme,status:'PASS_BROWSER',headerBadgeRemoved:true,sidebarBadgeVisible:true,dashboardNoticePreserved:true,controls});await p.close()
}}finally{await b.close();fs.writeFileSync(out+'/results.json',JSON.stringify(rows,null,2))}
console.log(JSON.stringify({cases:rows.length}))
