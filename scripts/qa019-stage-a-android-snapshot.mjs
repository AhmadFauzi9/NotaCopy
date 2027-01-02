import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {DatabaseSync,backup} from 'node:sqlite'
const root='src-tauri/target/qa019-stage-a-r8',mode=process.argv[2]??'after-update',serial='0e07d48f0403',pkg='id.notacopy.app.goal04qa'
assert.match(mode,/^[a-z-]+$/)
const raw=root+'/android-'+mode+'-raw',dest=root+'/android-'+mode+'.sqlite',reuse=process.argv.includes('--inspect-existing')
assert.ok(reuse?fs.existsSync(dest):!fs.existsSync(dest),'Snapshot Android tidak sesuai mode')
const adb=(args,binary=false)=>{const r=spawnSync('adb',['-s',serial,...args],{encoding:binary?undefined:'utf8',windowsHide:true,maxBuffer:50000000});if(r.status!==0)throw new Error('ADB gagal membaca QA');return r.stdout}
if(!reuse){
const files=['notacopy.db','notacopy.db-wal'].filter(file=>spawnSync('adb',['-s',serial,'shell','run-as',pkg,'test','-f',file],{windowsHide:true}).status===0)
const sourceHashes=()=>Object.fromEntries(files.map(file=>[file,adb(['shell','run-as',pkg,'sha256sum',file]).trim().split(/\s+/)[0]])),before=sourceHashes()
fs.mkdirSync(raw,{recursive:true})
for(const file of files){const data=adb(['exec-out','run-as',pkg,'cat',file],true);assert.equal(crypto.createHash('sha256').update(data).digest('hex'),before[file]);fs.writeFileSync(raw+'/'+file,data)}
assert.deepEqual(sourceHashes(),before,'DB/WAL berubah saat disalin; jangan pakai hasil')
const input=new DatabaseSync(raw+'/notacopy.db',{readOnly:true});await backup(input,path.resolve(dest));input.close()
}
const db=new DatabaseSync(dest,{readOnly:true}),old=new DatabaseSync(root+'/android-before-update.sqlite',{readOnly:true})
assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0)
const schema=d=>d.prepare("SELECT type,name,sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name").all();assert.deepEqual(schema(db),schema(old))
const preserved=[]
for(const table of ['transactions','transaction_items','payments','transaction_history','customers','services','service_prices','price_tiers','business_profile','receipt_settings','paper_sizes','issued_invoice_numbers']){
 const original=old.prepare('SELECT * FROM '+table).all(),current=db.prepare('SELECT * FROM '+table).all()
 const excluded=mode!=='after-update'&&['services','service_prices'].includes(table)?['created_at','updated_at']:[]
 const normalize=row=>JSON.stringify(Object.fromEntries(Object.entries(row).filter(([key])=>!excluded.includes(key))))
 const set=new Set(current.map(normalize))
 assert.ok(original.every(x=>set.has(normalize(x))),'Record awal Android berubah: '+table)
 preserved.push({table,originalRows:original.length,currentRows:current.length,originalBusinessFieldsUnchanged:true,excludedResaveTimestampFields:excluded})
}
const counts={transactions:db.prepare('SELECT COUNT(*) n FROM transactions').get().n,payments:db.prepare('SELECT COUNT(*) n FROM payments').get().n};db.close();old.close()
const result={at:new Date().toISOString(),status:'PASS_PERANGKAT_ANDROID',mode,scope:'Stable source-hash-verified physical QA DB/WAL; host SQLite inspection',counts,schemaUnchanged:true,integrity:'ok',foreignKeyViolations:0,preserved,snapshotSha256:crypto.createHash('sha256').update(fs.readFileSync(dest)).digest('hex')}
fs.writeFileSync(root+'/android-'+mode+'.json',JSON.stringify(result,null,2));console.log(JSON.stringify({mode,status:result.status,counts,originalRowsUnchanged:true,integrity:'ok'}))
