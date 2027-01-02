import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='src-tauri/target/windows-local-panel',results=[],b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']){
 const p=await b.newPage({viewport:{width,height:1000}})
 await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t),theme)
 await p.goto('http://localhost:5173/backup');await p.locator('.backup-settings').waitFor()
 await p.evaluate(async()=>{
  const f=await import('/scripts/windows-local-panel-fixture.ts');window.__qaCalls=[]
  window.__TAURI_INTERNALS__={invoke:async(command,args={})=>{
   window.__qaCalls.push({command,action:args.action})
   if(command==='load_backup_config')return{directory:'C:\\NotaCopy-QA\\Cadangan',schedule:'off',retention:7,lastBackup:{createdAtUnix:1798842900,path:'C:\\NotaCopy-QA\\Cadangan\\NotaCopy.sqlite',kind:'manual'}}
   if(command==='list_local_backups')return[{path:'C:\\NotaCopy-QA\\Cadangan\\NotaCopy.sqlite',name:'NotaCopy.sqlite',bytes:221184,modifiedAtUnix:1798842900,automatic:false,safety:false,valid:true}]
   if(command==='native_drive'){
    if(args.action==='available')return{available:true}
    if(args.action==='status')return{configured:true,connected:false}
    if(args.action==='scheduleStatus')return{config:{enabled:false,background:false,frequency:'daily',weekday:0,time:'21:00'},status:'disabled',attempts:0,blocked:false,background:{registered:false,platform:'Windows Task Scheduler'}}
   }
   throw new Error('Unexpected QA command '+command)
  }}
  const host=document.createElement('div');host.className='app-shell';host.style.display='block'
  document.querySelector('.main-area main').replaceChildren(host)
  f.createRoot(host).render(f.createElement(f.DemoProvider,{native:true,repository:new f.MockTransactionRepository()},f.createElement(f.BackupPage)))
 })
 await p.getByRole('heading',{name:'Cadangan lokal',exact:true}).waitFor()
 await p.getByText('Jadwal cadangan lokal belum tersedia',{exact:false}).waitFor()
 assert.equal(await p.getByRole('button',{name:'Cadangkan sekarang',exact:true}).isEnabled(),true)
 await p.getByRole('button',{name:'Pilih folder',exact:true}).waitFor()
 await p.getByRole('heading',{name:'Riwayat Cadangan Lokal',exact:true}).waitFor()
 assert.equal(await p.locator('.local-backup-row').count(),1)
 await p.getByRole('button',{name:'Muat ulang',exact:true}).last().dispatchEvent('click')
 assert.ok((await p.evaluate(()=>window.__qaCalls)).filter(x=>x.command==='list_local_backups').length>=2)
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
 await p.screenshot({path:`${out}/${width}-${theme}.png`,fullPage:true});results.push({width,theme,status:'PASS_BROWSER',scope:'Native Windows branch with isolated IPC fixture; not native backup runtime'});await p.close()
}}finally{await b.close();fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,2))}
console.log(JSON.stringify({cases:results.length}))
