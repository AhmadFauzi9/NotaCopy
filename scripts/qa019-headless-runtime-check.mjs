import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const base='src-tauri/target/qa019-independent',exe=path.resolve(process.argv[2]??'src-tauri/target/release/notacopy.exe'),profile=fs.mkdtempSync(path.resolve(base,'fixed-headless-')),root=path.join(profile,'id.notacopy.driveqa'),drive=path.join(root,'drive-qa')
fs.mkdirSync(drive,{recursive:true});fs.writeFileSync(path.join(root,'notacopy.db'),Buffer.alloc(0));fs.writeFileSync(path.join(drive,'schedule.json'),'{}')
const cycles=[];for(let i=0;i<20;i++){const start=Date.now(),r=spawnSync(exe,['--background-backup'],{env:{...process.env,APPDATA:profile},windowsHide:true,timeout:15000,encoding:'utf8'});assert.ifError(r.error);assert.equal(r.status,0,'QA runner must accept headless bootstrap; exit2 means feature disabled');const receipt=JSON.parse(fs.readFileSync(path.join(drive,'background-last.json'),'utf8'));assert.equal(receipt.status,'disabled');assert.equal(fs.statSync(path.join(root,'notacopy.db')).size,0);assert.ok(!fs.existsSync(path.join(drive,'archives')));cycles.push({i:i+1,ms:Date.now()-start,exit:r.status,status:receipt.status})}
fs.writeFileSync(base+'/fixed-headless-20.json',JSON.stringify({status:'PASS_AUTO',scope:'Windows native headless executable disabled schedule; not GUI or Google backup',exe,sha256:crypto.createHash('sha256').update(fs.readFileSync(exe)).digest('hex').toUpperCase(),profile,cycles},null,2));console.log('PASS20 native headless process cycles in isolated APPDATA, feature regression fixed')
