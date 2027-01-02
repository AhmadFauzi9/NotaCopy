import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {DatabaseSync,backup} from 'node:sqlite'
const root='src-tauri/target/qa019-stage-a-r8',raw=root+'/android-before-raw',serial='0e07d48f0403',pkg='id.notacopy.app.goal04qa'
const adb=(args,binary=false)=>{const r=spawnSync('adb',['-s',serial,...args],{encoding:binary?undefined:'utf8',windowsHide:true,maxBuffer:30000000});if(r.status!==0)throw new Error('ADB gagal: '+args.slice(0,3).join(' '));return r.stdout}
const running=()=>spawnSync('adb',['-s',serial,'shell','pidof',pkg],{encoding:'utf8',windowsHide:true}).stdout.trim()
assert.equal(running(),'','Aplikasi harus tidak berjalan saat menyalin DB+WAL')
assert.ok(!fs.existsSync(root+'/android-before-update.sqlite'),'Jangan timpa baseline Android')
fs.mkdirSync(raw,{recursive:true})
for(const file of ['notacopy.db','notacopy.db-wal','notacopy.db-shm']){
 const exists=spawnSync('adb',['-s',serial,'shell','run-as',pkg,'test','-f',file],{windowsHide:true}).status===0
 if(exists)fs.writeFileSync(raw+'/'+file,adb(['exec-out','run-as',pkg,'cat',file],true))
}
assert.equal(running(),'','Proses berubah selama pengambilan; snapshot harus diulang')
const db=new DatabaseSync(raw+'/notacopy.db',{readOnly:true});await backup(db,path.resolve(root+'/android-before-update.sqlite'));db.close()
const snapshot=new DatabaseSync(root+'/android-before-update.sqlite',{readOnly:true})
assert.equal(snapshot.prepare('PRAGMA integrity_check').get().integrity_check,'ok');assert.equal(snapshot.prepare('PRAGMA foreign_key_check').all().length,0)
const counts={};for(const table of ['transactions','payments','customers','services'])counts[table]=snapshot.prepare('SELECT COUNT(*) n FROM '+table).get().n
snapshot.close()
const apk=adb(['shell','pm','path',pkg]).trim().replace(/^package:/,'');assert.ok(apk.startsWith('/data/app/')&&apk.endsWith('/base.apk'))
adb(['pull',apk,path.resolve(root+'/android-before.apk')])
const result={at:new Date().toISOString(),platform:'physical Android Redmi Note 9',android:adb(['shell','getprop','ro.build.version.release']).trim(),sdk:adb(['shell','getprop','ro.build.version.sdk']).trim(),miui:adb(['shell','getprop','ro.miui.ui.version.name']).trim(),package:pkg,version:'0.1.9',versionCode:1014,apkSha256:crypto.createHash('sha256').update(fs.readFileSync(root+'/android-before.apk')).digest('hex'),databaseSha256:crypto.createHash('sha256').update(fs.readFileSync(root+'/android-before-update.sqlite')).digest('hex'),counts,integrity:'ok',foreignKeyViolations:0,appNotRunningDuringCapture:true,forceStopUsed:false}
fs.writeFileSync(root+'/android-before-summary.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result))
