import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const snapshot='src-tauri/target/qa019-stage-a-r8',delivery='src-tauri/target/qa-delivery/qa-0.1.9-r8-code1015-2027-01-02',hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase(),mode=process.argv[2]??'windows';fs.mkdirSync(delivery,{recursive:true})
const copy=(source,file)=>{const dest=`${delivery}/${file}`;if(fs.existsSync(dest))assert.equal(hash(source),hash(dest),'Do not overwrite different artifact');else fs.copyFileSync(source,dest);return {file,sha256:hash(dest),bytes:fs.statSync(dest).size}}
if(mode==='windows'){
 assert.equal(JSON.parse(fs.readFileSync(`${snapshot}/windows-build-result.json`,'utf8')).exitCode,0)
 const artifacts=[copy('src-tauri/target/release/bundle/nsis/NotaCopy Drive QA_0.1.9_x64-setup.exe','NotaCopy-QA-0.1.9-Windows-x64-r8-setup.exe'),copy('src-tauri/target/release/notacopy.exe','notacopy-qa019-r8.exe')]
 const exe=path.resolve(delivery,artifacts[1].file),symbols=fs.readFileSync(exe).toString('latin1'),html=fs.readFileSync(`${snapshot}/frontend/index.html`,'utf8'),js=html.match(/\/assets\/(index-[^" ]+\.js)/)[1],css=html.match(/\/assets\/(index-[^" ]+\.css)/)[1];for(const token of [js,css,'--background-backup','id.notacopy.driveqa'])assert.ok(symbols.includes(token),'Missing Windows embedded asset/feature: '+token)
 const profile=fs.mkdtempSync(path.resolve(snapshot,'headless-r8-')),appRoot=path.join(profile,'id.notacopy.driveqa'),drive=path.join(appRoot,'drive-qa');fs.mkdirSync(drive,{recursive:true});fs.writeFileSync(path.join(appRoot,'notacopy.db'),Buffer.alloc(0));fs.writeFileSync(path.join(drive,'schedule.json'),'{}');const runs=[]
 for(let i=0;i<3;i++){const r=spawnSync(exe,['--background-backup'],{env:{...process.env,APPDATA:profile},encoding:'utf8',windowsHide:true,timeout:20000});assert.equal(r.status,0);const receipt=JSON.parse(fs.readFileSync(path.join(drive,'background-last.json'),'utf8'));assert.equal(receipt.status,'disabled');runs.push({cycle:i+1,exitCode:r.status,status:receipt.status})}assert.equal(fs.statSync(path.join(appRoot,'notacopy.db')).size,0)
 fs.writeFileSync(`${snapshot}/windows-package-verification.json`,JSON.stringify({at:new Date().toISOString(),status:'PASS_AUTO',artifacts,js,css,headlessRuns:runs,scope:'Static package/assets/identity and isolated disabled headless runner only; not installed GUI or scheduled Google runtime'},null,2));console.log(JSON.stringify({platform:'Windows',artifacts,headlessCycles:runs.length,frontend:[js,css]}))
}else if(mode==='android'){
 const source='src-tauri/gen/android/app/build/outputs/apk/universal/release/app-universal-release.apk';const entry=copy(source,'NotaCopy-QA-0.1.9-Android-ARM64-code1015-r8.apk');fs.writeFileSync(`${snapshot}/android-artifact.json`,JSON.stringify({at:new Date().toISOString(),versionCode:1015,...entry},null,2));console.log(JSON.stringify(entry))
}else throw new Error('Unknown package mode')
