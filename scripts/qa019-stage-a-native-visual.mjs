import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-stage-a-r8/native-visual';fs.mkdirSync(out,{recursive:true})
const b=await chromium.connectOverCDP('http://127.0.0.1:9239'),results=[];let settings,call
try{
 const p=b.contexts()[0].pages().find(p=>p.url().includes('tauri.localhost'))
 call=(command,args={})=>p.evaluate(({command,args})=>window.__TAURI_INTERNALS__.invoke(command,args),{command,args})
 assert.equal((await call('plugin:path|resolve_directory',{directory:13})).replaceAll('\\','/'),'C:/Users/Jipau/AppData/Roaming/id.notacopy.driveqa')
 settings=await call('load_settings')
 for(const theme of ['Terang','Gelap']){
  await call('save_settings',{settings:{...settings,preferences:{...settings.preferences,appearance:theme}}})
  for(const width of [320,399,768,1440])for(const [name,route]of [['orders','/pesanan'],['piutang','/transaksi?tab=piutang'],['catalog','/pengaturan?bagian=services']]){
   await p.setViewportSize({width,height:900});await p.goto('http://tauri.localhost'+route)
   await p.locator('main').first().waitFor();await p.waitForFunction(t=>document.documentElement.dataset.theme===t,theme==='Gelap'?'dark':'light')
   await p.evaluate(()=>document.fonts.ready)
   const actual=await p.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth>innerWidth+1,theme:document.documentElement.dataset.theme}))
   results.push({page:name,requestedWidth:width,appearance:theme,...actual,status:actual.overflow?'FAIL':'PASS_NATIVE_WINDOWS'})
   await p.screenshot({path:`${out}/${name}-${width}-${theme}.png`,fullPage:false})
   fs.writeFileSync(out+'/results.json',JSON.stringify({scope:'Installed Windows r8 WebView responsive emulation; not Android physical device',results},null,2))
  }
 }
 assert.ok(results.every(r=>!r.overflow),'Ada overflow native; periksa results.json')
 console.log(JSON.stringify({cases:results.length,status:'PASS_NATIVE_WINDOWS',scope:'Windows WebView responsive emulation'}))
}finally{if(settings&&call)await call('save_settings',{settings});await b.close()}
