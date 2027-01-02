import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='src-tauri/target/settings-back-navigation',b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of [399,1440])for(const theme of ['Terang','Gelap']){
 const p=await b.newPage({viewport:{width,height:900}});await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 const gear=()=>p.getByRole('link',{name:'Buka Pengaturan',exact:true}),category=name=>p.getByRole('button',{name,exact:false}).filter({has:p.locator('.settings-nav-copy')})
 const open=async name=>{await category(name).click();await p.locator('.settings-content-heading').waitFor()}
 const hub=async()=>{await p.waitForFunction(()=>location.pathname==='/pengaturan'&&!new URLSearchParams(location.search).has('bagian'));assert.equal(await p.locator('.settings-content-heading').count(),0)}
 await p.goto('http://localhost:5173/transaksi');await gear().click();await hub()
 await open('Profil usaha');await gear().click();await hub()
 await open('Desain nota');await p.goBack();await hub();await p.goBack();await p.waitForURL('**/transaksi')
 await gear().click();await open('Profil usaha')
 await p.getByRole('textbox',{name:'Nama usaha',exact:true}).fill('Perubahan belum disimpan QA')
 await gear().click();let d=p.getByRole('alertdialog',{name:'Buang perubahan?',exact:true});await d.waitFor();await d.getByRole('button',{name:'Batal',exact:true}).click();assert.match(p.url(),/bagian=profile/)
 assert.equal(await p.evaluate(()=>window.__notacopyDismissTopLayer()),true)
 await d.waitFor();await d.getByRole('button',{name:'Batal',exact:true}).click();assert.equal(await p.getByRole('textbox',{name:'Nama usaha',exact:true}).inputValue(),'Perubahan belum disimpan QA')
 await p.evaluate(()=>window.__notacopyDismissTopLayer());await d.getByRole('button',{name:'Buang perubahan',exact:true}).click();await hub()
 await p.goBack();await p.waitForURL('**/transaksi')
 await p.goto('http://localhost:5173/pengaturan?bagian=receipt');await p.locator('.settings-content-heading').waitFor();await gear().click();await hub()
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
 await p.screenshot({path:`${out}/${width}-${theme}-hub.png`});results.push({width,theme,status:'PASS_BROWSER',gearReturnsToHub:true,historyHubThenOrigin:true,androidBackBridgeOrder:true,unsavedCancelPreservesInput:true,directLinkReturnsToHub:true});await p.close()
}}finally{await b.close();fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,2))}
console.log(JSON.stringify({cases:results.length,scope:'Browser history and Android JS back-layer bridge; not physical Android gesture'}))
