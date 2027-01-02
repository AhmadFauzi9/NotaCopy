import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='src-tauri/target/window-identity',results=[],browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{for(const width of [320,399,768,1440])for(const theme of ['light','dark']){
 const p=await browser.newPage({viewport:{width,height:900}})
 await p.goto('http://localhost:5173/')
 await p.locator('.topbar').waitFor()
 await p.evaluate(async theme=>{
  const reactModule=await import('/node_modules/.vite/deps/react.js'),clientModule=await import('/node_modules/.vite/deps/react-dom_client.js'),{WorkspaceLoading}=await import('/src/components/layout/WorkspaceLoading.tsx')
  const React=reactModule.default??reactModule,createRoot=clientModule.createRoot??clientModule.default.createRoot
  document.documentElement.dataset.theme=theme
  document.getElementById('root').style.display='none'
  const host=document.createElement('div');document.body.append(host);createRoot(host).render(React.createElement(WorkspaceLoading))
 },theme)
 await p.getByRole('status').filter({hasText:'Menyiapkan ruang kerja'}).waitFor()
 const geometry=await p.locator('.workspace-loading-content').evaluate(e=>{const r=e.getBoundingClientRect();return{centerX:r.x+r.width/2,centerY:r.y+r.height/2,scroll:document.documentElement.scrollWidth,width:innerWidth}})
 assert.ok(Math.abs(geometry.centerX-width/2)<2);assert.ok(Math.abs(geometry.centerY-450)<2);assert.ok(geometry.scroll<=width)
 await p.screenshot({path:`${out}/loading-${width}-${theme}.png`});results.push({width,theme,status:'PASS_BROWSER',...geometry});await p.close()
}}finally{await browser.close();fs.writeFileSync(out+'/loading-results.json',JSON.stringify(results,null,2))}
console.log(JSON.stringify({cases:results.length,status:'PASS_BROWSER'}))
