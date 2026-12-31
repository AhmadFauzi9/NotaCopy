import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import path from 'node:path'
const out='src-tauri/target/qa019-independent';fs.mkdirSync(out,{recursive:true})
const read=p=>{const b=fs.readFileSync(p);return b.toString(b[0]===255&&b[1]===254?'utf16le':'utf8').replace(/^\uFEFF/,'')},hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase()
const manifest=JSON.parse(read('docs/QA_0_1_9_MANIFEST.json')),dir='src-tauri/target/qa-delivery/qa-0.1.9-2026-12-31',results=[]
for(const [platform,a]of Object.entries(manifest.artifacts)){const actual=hash(dir+'/'+a.file);assert.equal(actual,a.sha256);results.push({id:'PKG-'+platform,platform,status:'PASS_AUTO',version:manifest.qaVersion,code:platform==='android'?1011:null,hash:actual,at:new Date().toISOString(),evidence:'package-hash.json'})}
fs.writeFileSync(out+'/package-hash.json',JSON.stringify(results,null,2))
const inputs=JSON.parse(read(manifest.sourceSnapshot+'/source-input-sha256.json'));assert.equal(inputs.length,382);for(const e of inputs)assert.equal(hash(e.file).toLowerCase(),e.sha256)
const old=JSON.parse(read('src-tauri/target/qa019/windows-verification.json')),exe='src-tauri/target/release/notacopy.exe';assert.equal(hash(exe),old.sha256)
const evidence={vitest:/500 passed/,rust:/74 passed; 0 failed; 1 ignored/,kotlin:/BUILD SUCCESSFUL/,frontend:/built in/}
for(const [key,re]of Object.entries(evidence)){const file={vitest:'vitest.log',rust:'rust.log',kotlin:'kotlin-tests.log',frontend:'frontend.log'}[key];assert.match(read('src-tauri/target/qa019/'+file),re)}
fs.writeFileSync(out+'/existing-evidence.json',JSON.stringify({at:new Date().toISOString(),inputFiles:382,unchanged:true,logHashes:Object.fromEntries(['vitest.log','rust.log','kotlin-tests.log','frontend.log','typecheck.log','lint.log','dex-verification.log'].map(f=>[f,hash('src-tauri/target/qa019/'+f)])),status:'PASS_AUTO reuse matching snapshot evidence; not native runtime'},null,2))
// Only this CLI path explicitly resolves APPDATA; GUI uses Windows Known Folders and is not launched.
const profile=fs.mkdtempSync(path.resolve(out,'headless-isolated-')),root=path.join(profile,'id.notacopy.driveqa'),drive=path.join(root,'drive-qa');fs.mkdirSync(drive,{recursive:true});fs.writeFileSync(path.join(root,'notacopy.db'),Buffer.alloc(0));fs.writeFileSync(path.join(drive,'schedule.json'),'{}')
const cycles=[];for(let i=0;i<20;i++){const start=Date.now(),r=spawnSync(path.resolve(exe),['--background-backup'],{env:{...process.env,APPDATA:profile},windowsHide:true,timeout:15000,encoding:'utf8'});assert.ifError(r.error);assert.equal(r.status,0);const receipt=JSON.parse(fs.readFileSync(path.join(drive,'background-last.json'),'utf8'));assert.equal(receipt.status,'disabled');assert.equal(fs.statSync(path.join(root,'notacopy.db')).size,0);assert.ok(!fs.existsSync(path.join(drive,'archives')));cycles.push({cycle:i+1,exit:r.status,ms:Date.now()-start,status:receipt.status})}
fs.writeFileSync(out+'/headless-20-cycles.json',JSON.stringify({status:'PASS_AUTO native headless process only, not installed GUI startup or Google',exeHash:hash(exe),isolatedFolder:profile,cycles},null,2))
const devices=spawnSync('adb',['devices','-l'],{encoding:'utf8'});fs.writeFileSync(out+'/adb-devices.txt',devices.stdout+devices.stderr)
console.log('PASS final installer/APK checksums,382source input hashes,existing log evidence and20isolated headless cycles; no GUI/Google claims')
