import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const out='src-tauri/target/qa019-independent/scheduler-second',b=await chromium.connectOverCDP('http://127.0.0.1:9239',{timeout:10000})
try{
 const p=b.contexts()[0].pages()[0];await p.goto('http://tauri.localhost/backup');await p.getByText('Terdaftar pada sistem.',{exact:false}).waitFor({timeout:15000});await p.screenshot({path:`${out}/windows-r6-scheduler-registered.png`,fullPage:true,timeout:15000})
 const r=await p.evaluate(()=>({at:new Date().toISOString(),width:innerWidth,scrollWidth:document.documentElement.scrollWidth,registeredTextVisible:document.body.innerText.includes('Terdaftar pada sistem.'),theme:document.documentElement.className}));assert.equal(r.registeredTextVisible,true);assert.ok(r.scrollWidth<=r.width+1);fs.writeFileSync(`${out}/windows-r6-scheduler-ui.json`,JSON.stringify(r,null,2));console.log(JSON.stringify(r))
}finally{await b.close()}
