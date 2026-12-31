import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import {execFileSync,spawnSync} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
const adb='C:/Users/Jipau/AppData/Local/Android/Sdk/platform-tools/adb.exe',pkg='id.notacopy.app.goal04qa',out=process.argv[2]??'src-tauri/target/qa019-independent',root=fs.mkdtempSync(path.resolve(out,'workmanager-inspection-')),base='no_backup/androidx.work.workdb',files=[base]
if(spawnSync(adb,['shell','run-as',pkg,'test','-f',base+'-wal']).status===0)files.push(base+'-wal')
const hashes=()=>Object.fromEntries(files.map(f=>[f,execFileSync(adb,['shell','run-as',pkg,'sha256sum',f],{encoding:'utf8',timeout:15000}).trim().split(/\s+/)[0]])),before=hashes()
for(const f of files){const bytes=execFileSync(adb,['exec-out','run-as',pkg,'cat',f],{timeout:15000,maxBuffer:50000000});assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),before[f]);fs.writeFileSync(path.join(root,path.basename(f)),bytes)}
assert.deepEqual(hashes(),before)
const db=new DatabaseSync(path.join(root,'androidx.work.workdb'),{readOnly:true}),rows=db.prepare("SELECT n.name,w.state,w.run_attempt_count,w.initial_delay FROM WorkSpec w JOIN WorkName n ON n.work_spec_id=w.id WHERE n.name LIKE 'notacopy-drive-qa-%'").all();db.close()
const active={};for(const r of rows)if(![2,3,5].includes(r.state))active[r.name]=(active[r.name]??0)+1
for(const n of Object.values(active))assert.equal(n,1)
const result={at:new Date().toISOString(),status:'PASS_AUTO',scope:'stable copy of real Android WorkManager SQLite; registration uniqueness only, not execution',activeByUniqueName:active,rows,noDeviceWrites:true}
fs.writeFileSync(out+'/android-workmanager-registration.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2))
