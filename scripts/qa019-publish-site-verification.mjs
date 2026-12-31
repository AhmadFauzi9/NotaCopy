import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const file='google647c622858b38543.html',content=fs.readFileSync(`docs/oauth-public-draft/${file}`),repo='/repos/AhmadFauzi9/notacopy-info',out='src-tauri/target/qa019-independent'
assert.match(content.toString(),/^google-site-verification: google647c622858b38543.html\s*$/)
const auth=spawnSync('git',['-c','credential.interactive=never','credential','fill'],{input:'protocol=https\nhost=github.com\npath=AhmadFauzi9/NotaCopy.git\n\n',env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never'},encoding:'utf8',timeout:15000,windowsHide:true});assert.equal(auth.status,0)
const fields=Object.fromEntries(auth.stdout.trim().split('\n').map(l=>{const i=l.indexOf('=');return[l.slice(0,i),l.slice(i+1).trim()]}));assert.ok(fields.password)
const headers={Authorization:`Bearer ${fields.password}`,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'NotaCopy-Site-Verification','Content-Type':'application/json'}
const endpoint='https://api.github.com'+repo+'/contents/'+file
const existing=await fetch(endpoint,{headers});assert.ok([200,404].includes(existing.status))
let result
if(existing.status===404){const r=await fetch(endpoint,{method:'PUT',headers,body:JSON.stringify({message:'Add Google ownership verification file',content:content.toString('base64'),branch:'main'})});assert.equal(r.status,201);const j=await r.json();result={commit:j.commit.sha,created:true}}
else{const j=await existing.json();assert.equal(Buffer.from(j.content,'base64').toString(),content.toString());result={created:false,alreadyMatches:true}}
fs.writeFileSync(`${out}/github-site-verification-publication.json`,JSON.stringify({at:new Date().toISOString(),repository:'AhmadFauzi9/notacopy-info',file,...result,scope:'Only Google public site-verification file; no app source'},null,2));console.log(JSON.stringify(result))
