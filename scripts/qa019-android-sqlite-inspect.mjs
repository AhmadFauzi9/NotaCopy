import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import {execFileSync,spawnSync} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
const adb='C:/Users/Jipau/AppData/Local/Android/Sdk/platform-tools/adb.exe',pkg='id.notacopy.app.goal04qa',out='src-tauri/target/qa019-independent',root=fs.mkdtempSync(path.resolve(out,'android-db-inspection-'))
const files=['notacopy.db'];if(spawnSync(adb,['shell','run-as',pkg,'test','-f','notacopy.db-wal']).status===0)files.push('notacopy.db-wal')
const hashes=()=>Object.fromEntries(files.map(file=>[file,execFileSync(adb,['shell','run-as',pkg,'sha256sum',file],{encoding:'utf8',timeout:15000}).trim().split(/\s+/)[0]]))
const before=hashes()
for(const file of files){const bytes=execFileSync(adb,['exec-out','run-as',pkg,'cat',file],{maxBuffer:50000000,timeout:15000});assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),before[file]);fs.writeFileSync(path.join(root,file),bytes)}
assert.deepEqual(hashes(),before,'Source QA DB/WAL berubah saat disalin; jangan gunakan salinan untuk bukti')
const db=new DatabaseSync(path.join(root,'notacopy.db'),{readOnly:true}),integrity=db.prepare('PRAGMA integrity_check').all(),fk=db.prepare('PRAGMA foreign_key_check').all(),transactions=db.prepare('SELECT COUNT(*) AS n FROM transactions').get().n,payments=db.prepare('SELECT COUNT(*) AS n FROM payments').get().n
db.close();assert.deepEqual(integrity,[Object.assign(Object.create(null),{integrity_check:'ok'})]);assert.equal(fk.length,0)
const result={at:new Date().toISOString(),status:'PASS_AUTO',scope:'host SQLite inspecting stable hash-verified DB+WAL copy from physical Android QA; not restore/backup-engine test',sourceFiles:files,sourceHashes:before,integrityCheck:'ok',foreignKeyViolations:fk.length,transactions,payments,copyDirectory:root,noDeviceWrites:true}
const resultFile=process.argv[2]??'android-sqlite-inspection.json';assert.match(resultFile,/^[a-z0-9-]+\.json$/)
fs.writeFileSync(out+'/'+resultFile,JSON.stringify(result,null,2));console.log(JSON.stringify({status:result.status,integrityCheck:result.integrityCheck,foreignKeyViolations:fk.length,transactions,payments,scope:result.scope}))
