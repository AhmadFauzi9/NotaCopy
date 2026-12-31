import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const platform=process.argv[2]??'windows',out='src-tauri/target/qa019-independent',b=await chromium.connectOverCDP('http://127.0.0.1:'+(platform==='android'?'9244':'9239'))
let originalSettings
try{
 const p=b.contexts()[0].pages()[0],results=[]
 const scope=await p.evaluate(()=>window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory',{directory:13}))
 assert.match(scope,platform==='android'?/id\.notacopy\.app\.goal04qa/:/\\NotaCopyQA019\\/)
 const light=platform==='windows'&&process.argv.includes('--light'),suffix=light?'-light':''
 if(light){originalSettings=await p.evaluate(()=>window.__TAURI_INTERNALS__.invoke('load_settings'));await p.evaluate(settings=>window.__TAURI_INTERNALS__.invoke('save_settings',{settings:{...settings,preferences:{...settings.preferences,appearance:'Terang'}}}),originalSettings)}
 const inspect=()=>p.evaluate(()=>({at:new Date().toISOString(),width:innerWidth,height:innerHeight,documentWidth:document.documentElement.scrollWidth,horizontalOverflow:document.documentElement.scrollWidth>innerWidth+1,dialogs:document.querySelectorAll('[role=dialog]').length,buttons:document.querySelectorAll('button').length,theme:document.documentElement.className}))
 if(platform==='android'){
  // Tidak mengubah route, tema, ukuran layar, isi formulir atau data pada perangkat pengguna.
  results.push(await inspect());fs.writeFileSync(out+'/android-native-visual.json',JSON.stringify({scope:'physical Android current screen; read-only',results},null,2));await p.screenshot({path:out+'/android-current-native.png',fullPage:false,timeout:10000})
 }else{
  for(const width of [320,399,768,1440]){
   await p.setViewportSize({width,height:900})
   for(const [name,route]of [['orders','/pesanan'],['piutang','/transaksi?tab=piutang'],['backup','/backup']]){
    await p.goto('http://tauri.localhost'+route);await p.locator('main').first().waitFor()
    const r={page:name,requestedWidth:width,...await inspect()};results.push(r)
    fs.writeFileSync(out+`/windows-native-visual${suffix}.json`,JSON.stringify({scope:'installed Windows WebView responsive emulation',results},null,2))
    await p.screenshot({path:out+`/windows-native-${name}-${width}${suffix}.png`,fullPage:true,timeout:10000})
   }
  }
  await p.setViewportSize({width:1440,height:900})
 }
 fs.writeFileSync(out+`/${platform}-native-visual${suffix}.json`,JSON.stringify({scope:platform==='android'?'current physical-device screen, read-only':'installed Windows WebView responsive emulation; not physical Android',results},null,2))
 console.log(JSON.stringify({platform,screens:results.length,overflow:results.filter(r=>r.horizontalOverflow).length,actualWidths:results.map(r=>r.width)}))
}finally{if(originalSettings)await b.contexts()[0].pages()[0].evaluate(settings=>window.__TAURI_INTERNALS__.invoke('save_settings',{settings}),originalSettings);await b.close()}
