import {chromium} from 'playwright'
import fs from 'node:fs'
const b=await chromium.connectOverCDP('http://127.0.0.1:9244',{timeout:10000})
try{const p=b.contexts()[0].pages()[0],r=await p.evaluate(()=>{
 const input=document.querySelector('input[aria-label="Cari pelanggan atau nomor nota"]'),chain=[]
 for(let e=input;e;e=e.parentElement){const s=getComputedStyle(e),r=e.getBoundingClientRect();chain.push({tag:e.tagName,classes:typeof e.className==='string'?e.className:'',width:r.width,height:r.height,display:s.display,visibility:s.visibility,opacity:s.opacity,contentVisibility:s.contentVisibility})}
 return {at:new Date().toISOString(),visibility:document.visibilityState,hidden:document.hidden,width:innerWidth,height:innerHeight,chain}
 });fs.writeFileSync('src-tauri/target/qa019-independent/android-render-diagnostic.json',JSON.stringify(r,null,2));console.log(JSON.stringify(r,null,2))}finally{await b.close()}
