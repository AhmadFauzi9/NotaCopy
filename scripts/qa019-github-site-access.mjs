import {spawnSync} from 'node:child_process'
import fs from 'node:fs'
const out='src-tauri/target/qa019-independent'
// Reuse the standard Git credential helper for the authorized GitHub account.
// Its response stays in process memory and is never printed or written to disk.
const credential=spawnSync('git',['-c','credential.interactive=never','credential','fill'],{input:'protocol=https\nhost=github.com\npath=AhmadFauzi9/NotaCopy.git\n\n',env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never'},encoding:'utf8',timeout:15000,windowsHide:true})
if(credential.status!==0){console.log('GitHub auth existing tidak tersedia tanpa login interaktif');process.exit(2)}
const fields=Object.fromEntries(credential.stdout.trim().split('\n').map(l=>{const i=l.indexOf('=');return [l.slice(0,i),l.slice(i+1).trim()]}))
if(!fields.password){console.log('GitHub credential helper tidak menyediakan autentikasi');process.exit(2)}
const headers={Authorization:'Bearer '+fields.password,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'NotaCopy-QA-OAuth-Site'},user=await fetch('https://api.github.com/user',{headers})
if(!user.ok){console.log('GitHub auth existing ditolak; perlu login pemilik');process.exit(2)}
const identity=await user.json();if(identity.login.toLowerCase()!=='ahmadfauzi9'){console.log('Akun GitHub berbeda dari pemilik repositori tujuan; tidak menulis');process.exit(2)}
const repo=await fetch('https://api.github.com/repos/AhmadFauzi9/notacopy-info',{headers}),result={at:new Date().toISOString(),account:identity.login,repository:'AhmadFauzi9/notacopy-info',existingRepository:repo.status===200,repositoryStatus:repo.status,secretSaved:false,mutations:false}
fs.writeFileSync(out+'/github-site-access.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result))
