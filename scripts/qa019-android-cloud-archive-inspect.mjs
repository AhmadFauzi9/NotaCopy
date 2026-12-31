import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-independent',saved=JSON.parse(fs.readFileSync(out+'/android-google-restore-verified.json','utf8')),upload=JSON.parse(fs.readFileSync(out+'/android-google-backup.json','utf8')),adb='C:/Users/Jipau/AppData/Local/Android/Sdk/platform-tools/adb.exe',pkg='id.notacopy.app.goal04qa'
assert.match(saved.download.path,/^\/data\/user\/0\/id\.notacopy\.app\.goal04qa\/drive-qa\/downloads\//)
const bytes=execFileSync(adb,['exec-out','run-as',pkg,'cat',saved.download.path],{timeout:20000,maxBuffer:150000000}),sha=crypto.createHash('sha256').update(bytes).digest('hex'),magic=Buffer.from('NOTACOPY-BACKUP\0\x01')
assert.ok(bytes.subarray(0,magic.length).equals(magic));assert.equal(sha,upload.file.appProperties.sha256)
const ml=bytes.readUInt32BE(magic.length),dl=Number(bytes.readBigUInt64BE(magic.length+4)),offset=magic.length+12,manifest=JSON.parse(bytes.subarray(offset,offset+ml).toString('utf8')),dbBytes=bytes.subarray(offset+ml)
assert.equal(dbBytes.length,dl);assert.equal(crypto.createHash('sha256').update(dbBytes).digest('hex'),manifest.sha256)
const root=fs.mkdtempSync(path.resolve(out,'cloud-archive-inspection-')),dbPath=path.join(root,'snapshot.sqlite');fs.writeFileSync(path.join(root,'download.notacopy'),bytes);fs.writeFileSync(dbPath,dbBytes)
const db=new DatabaseSync(dbPath,{readOnly:true}),integrity=db.prepare('PRAGMA integrity_check').get().integrity_check,fk=db.prepare('PRAGMA foreign_key_check').all(),transactions=db.prepare('SELECT COUNT(*) AS n FROM transactions').get().n,payments=db.prepare('SELECT COUNT(*) AS n FROM payments').get().n;db.close();assert.equal(integrity,'ok');assert.equal(fk.length,0);assert.equal(transactions,saved.transactions);assert.equal(payments,saved.payments)
const result={at:new Date().toISOString(),status:'PASS_AUTO',scope:'independent host inspection of real Google backup downloaded and verified on physical Android',remoteSha256Matches:true,archiveSha256:sha,manifestSchemaVersion:manifest.schemaVersion,snapshotSha256:manifest.sha256,snapshotBytes:dl,archiveBytes:bytes.length,integrity,foreignKeyViolations:0,transactions,payments}
fs.writeFileSync(out+'/android-cloud-archive-inspection.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result))
