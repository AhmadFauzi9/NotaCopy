import {chromium} from 'playwright'
import fs from 'node:fs'
const b=await chromium.connectOverCDP('http://127.0.0.1:9239')
try{const p=b.contexts()[0].pages()[0];const r=await p.evaluate(async()=>({url:location.href,title:document.title,version:await window.__TAURI_INTERNALS__.invoke('plugin:app|version'),appConfig:await window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory',{directory:13}),transactions:(await window.__TAURI_INTERNALS__.invoke('load_transactions')).length,body:document.body.innerText.slice(0,1800)}));fs.writeFileSync('src-tauri/target/qa019-independent/native-inspect.json',JSON.stringify(r,null,2));console.log(JSON.stringify(r,null,2))}finally{await b.close()}
