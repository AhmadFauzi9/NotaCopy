import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const base=path.resolve('src-tauri/target/qa018'),exe=path.resolve('src-tauri/target/release/notacopy.exe')
const profile=fs.mkdtempSync(path.join(base,'headless-profile-')),root=path.join(profile,'id.notacopy.driveqa'),drive=path.join(root,'drive-qa')
fs.mkdirSync(drive,{recursive:true});fs.writeFileSync(path.join(root,'notacopy.db'),Buffer.alloc(0));fs.writeFileSync(path.join(drive,'schedule.json'),'{}')
const before=fs.readFileSync(path.join(root,'notacopy.db')),start=Date.now()
const result=spawnSync(exe,['--background-backup'],{env:{...process.env,APPDATA:profile},windowsHide:true,timeout:15000,encoding:'utf8'})
assert.ifError(result.error);assert.equal(result.status,0);assert.ok(Date.now()-start<15000)
assert.deepEqual(fs.readFileSync(path.join(root,'notacopy.db')),before)
assert.equal(JSON.parse(fs.readFileSync(path.join(drive,'background-last.json'),'utf8')).status,'disabled')
assert.ok(!fs.existsSync(path.join(drive,'archives')))
const output={result:'PASS headless disabled bootstrap host',exeSha256:crypto.createHash('sha256').update(fs.readFileSync(exe)).digest('hex').toUpperCase(),elapsedMs:Date.now()-start,usedRealGoogle:false,usedUserDatabase:false,nativeUpload:'NOT VERIFIED'}
fs.writeFileSync(path.join(base,'headless-probe.json'),JSON.stringify(output,null,2));console.log(output.result)
