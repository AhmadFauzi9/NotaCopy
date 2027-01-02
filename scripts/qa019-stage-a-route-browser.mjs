import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-stage-a-r8/browser-routes';fs.mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
const routes=['/','/kalkulator','/buat-nota','/transaksi','/transaksi?tab=piutang','/pesanan','/laporan','/pengaturan',...['profile','services','paper','customers','receipt','printer','backup','license','about'].map(x=>'/pengaturan?bagian='+x)]
try{
 for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']){
  const p=await b.newPage({viewport:{width,height:900}}),errors=[]
  p.on('pageerror',e=>errors.push(String(e)))
  await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
  for(const [i,route]of routes.entries()){
   await p.goto('http://127.0.0.1:5188'+route)
   await p.locator('main').first().waitFor()
   await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
   const inspect=await p.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth>innerWidth+1,heading:document.querySelector('main h1,main h2')?.textContent}))
   const status=!inspect.overflow&&errors.length===0?'PASS_BROWSER':'FAIL'
   results.push({route,width,theme,status,...inspect,errors:[...errors]})
   await p.screenshot({path:`${out}/${width}-${theme}-${i}.png`,fullPage:false})
   fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,2))
  }
  await p.close()
 }
 assert.ok(results.every(r=>r.status==='PASS_BROWSER'),'Ada route overflow atau runtime error; lihat results.json')
 console.log(JSON.stringify({cases:results.length,status:'PASS_BROWSER'}))
}finally{await b.close()}
