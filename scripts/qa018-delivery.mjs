import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const base='src-tauri/target/qa018-final',logs='src-tauri/target/qa018',out='src-tauri/target/qa-delivery/qa-0.1.8-2026-12-30'
const read=p=>{const b=fs.readFileSync(p);return b.toString(b[0]===255&&b[1]===254?'utf16le':'utf8').replace(/^\uFEFF/,'')}
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase()
const inputs=JSON.parse(read(base+'/source-input-sha256-validated.json'))
for(const item of inputs)assert.equal(hash(item.file).toLowerCase(),item.sha256,'Source changed after freeze: '+item.file)
const html=read(base+'/frontend/index.html'),asset=html.match(/assets\/(index-[^" ]+\.js)/)[1],css=html.match(/assets\/(index-[^" ]+\.css)/)[1]
const production=JSON.parse(read('src-tauri/tauri.conf.json')),windows=JSON.parse(read('src-tauri/tauri.driveqa.conf.json')),android=JSON.parse(read('src-tauri/tauri.android-driveqa.conf.json'))
assert.equal(production.version,'0.1.0');assert.equal(production.identifier,'id.notacopy.app');assert.equal(windows.identifier,'id.notacopy.driveqa');assert.equal(windows.version,'0.1.8');assert.equal(android.bundle.android.versionCode,1009)
const a=JSON.parse(read(logs+'/android-verification.json')),w=JSON.parse(read(logs+'/windows-verification.json'))
assert.equal(a.version,'0.1.8');assert.equal(a.versionCode,1009);assert.equal(a.package,'id.notacopy.app.goal04qa');assert.equal(a.frontendAsset,asset);assert.equal(a.frontendCssAsset,css);assert.equal(a.signature,'PASS');assert.match(a.backgroundScheduler,/PASS packaged/)
assert.equal(a.sha1,'D2:2F:29:F0:40:B5:72:EC:AD:95:51:83:36:5E:81:A6:F1:25:31:8A');assert.equal(w.ProductVersion,'0.1.8');assert.equal(w.FileVersion,'0.1.8');assert.equal(w.frontendAsset,asset);assert.equal(w.frontendCssAsset,css)
const evidence={
 'typecheck-final-owner.log':/tsc -b/,'lint-final-owner.log':/oxlint/,'vitest-final-owner.log':/404 passed/,
 'frontend-final-owner.log':/built in/,'rust-owner-final.log':/74 passed; 0 failed; 1 ignored/,
 'rust-doc.log':/0 passed; 0 failed; 0 ignored/,'kotlin-tests-owner.log':/BUILD SUCCESSFUL/,'windows-task-host.log':/PASS Task Scheduler API host/,
 'headless-final.log':/PASS headless disabled bootstrap host/,'background-settings-owner.log':/PASS 8 background settings/,
 'card-actions-owner.log':/PASS browser adapters/,'backup-layout-owner.log':/PASS 8 viewport\/theme combinations/,
 'visibility-owner.log':/PASS 77 visibility/,'modal-actions-owner.log':/PASS 176 modal/,
 'receivable-owner.log':/PASS 10 receivables/,'business-owner.log':/PASS business web 1440/,'business-dark-owner.log':/PASS business web 1440/,
 'theme-interactive-final.log':/PASS interactive 1440/,'category-owner.log':/PASS 4 category/,'windows-build-final.log':/Finished 1 bundle/,'android-build-final.log':/Finished 1 APK/
}
fs.mkdirSync(out+'/diagnostics',{recursive:true})
for(const [file,pattern]of Object.entries(evidence)){const log=read(logs+'/'+file);assert.match(log,pattern,'Required validation missing: '+file);fs.writeFileSync(out+'/diagnostics/'+file,log)}
const probe=JSON.parse(read(logs+'/headless-probe.json'));assert.equal(probe.exeSha256,hash('src-tauri/target/release/notacopy.exe'))
for(const file of ['android-verification.json','windows-verification.json','headless-probe.json'])fs.copyFileSync(logs+'/'+file,out+'/diagnostics/'+file)
const artifacts={windows:{source:'src-tauri/target/release/bundle/nsis/NotaCopy Drive QA_0.1.8_x64-setup.exe',file:'NotaCopy-Drive-QA-0.1.8-Windows-x64-setup.exe',identifier:windows.identifier,version:'0.1.8',architecture:'x64',authenticode:w.authenticode},android:{source:a.file,file:'NotaCopy-Drive-QA-0.1.8-Android-arm64-code1009.apk',identifier:a.package,version:'0.1.8',versionCode:1009,architecture:'ARM64',certificateSha1:a.sha1}}
for(const item of Object.values(artifacts)){fs.copyFileSync(item.source,out+'/'+item.file);delete item.source;item.bytes=fs.statSync(out+'/'+item.file).size;item.sha256=hash(out+'/'+item.file)}
const manifest={createdAt:new Date().toISOString(),qaVersion:'0.1.8',androidVersionCode:1009,baselineQa:'0.1.7',sourceBaseCommit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),includesUncommittedChanges:true,sourceFilesSha256:'source-input-sha256.json',sourceFilesVerified:inputs.length,frontendAsset:asset,frontendCssAsset:css,antigravityChangesPreserved:true,artifacts,automated:{vitest:'404 PASS / 55 files',rustHost:'74 PASS / 1 Credential Manager ignored',rustDocTests:'Completed; 0 documentation tests available',kotlinWorkManager:'2 PASS JVM/Robolectric; not Android device',windowsTaskSchedulerHost:'PASS register/update unique/hidden probe/disable/cleanup; temporary task without real credentials',headlessWindows:'PASS final executable bootstrap disabled with temporary profile; not real upload',typecheck:'PASS',lint:'Completed; 1 existing unused variable warning',frontendBuild:'PASS; existing chunk-size warning',visibility:'77 PASS / 21 routes',modals:'176 PASS isolated UI',receivables:'10 PASS',backupLayout:'48 rows / 8 viewport-theme combinations PASS',feedback:'40 opaque cases PASS',backgroundSettings:'8 viewport-theme cases PASS',backupCardActions:'PASS isolated adapters cancel/selected file/verification failure/busy',businessBrowser:'PASS 4 light widths + 2 dark widths',concurrency:'PASS shared repository/SQLite/engine plus cross-process maintenance; not installed runtime'},nativeBackground:{windows:'Implemented per-user InteractiveToken Task Scheduler and headless runner; Google transfer when closed NOT VERIFIED',android:'Implemented WorkManager + Application Context auth/JNI; physical device/real Google execution NOT VERIFIED',activation:'Explicit opt-in; legacy config defaults background=false',limits:['Windows requires owning Windows user logged in','Android work timing is inexact; execution after force stop not promised']},manualNative:'NOT VERIFIED; 64 manual CSV rows BELUM DIUJI',productionIdentityChanged:false,resetOrUninstallPerformed:false,realGoogleUsedForThisBuild:false,warnings:['Windows Authenticode unsigned (existing QA behavior)','Android existing QA signing/debuggable identity retained','Gradle deprecated API and large frontend chunks warnings','Installed upgrade/data retention/real Google/Android OEM behavior require owner tests']}
const sums=Object.values(artifacts).map(i=>i.sha256+'  '+i.file).join('\n')+'\n'
for(const [file,text]of [['QA_0_1_8_MANIFEST.json',JSON.stringify(manifest,null,2)+'\n'],['SHA256SUMS_QA_0_1_8.txt',sums]]){fs.writeFileSync('docs/'+file,text);fs.writeFileSync(out+'/'+file,text)}
fs.writeFileSync(out+'/manifest.json',JSON.stringify(manifest,null,2));fs.writeFileSync(out+'/SHA256SUMS.txt',sums)
fs.copyFileSync(base+'/source-input-sha256-validated.json',out+'/source-input-sha256.json');fs.copyFileSync(base+'/source-input-sha256.json',out+'/original-freeze-including-generated.json');fs.copyFileSync(base+'/build-generated-output-sha256.json',out+'/build-generated-output-sha256.json');fs.copyFileSync(base+'/assets.conf.json',out+'/assets.conf.json');fs.cpSync(base+'/frontend',out+'/frontend',{recursive:true})
const docs=['RILIS_QA_0_1_8.md','LAPORAN_PERKEMBANGAN_QA_0_1_8.md','UJI_NOTACOPY_QA_0_1_8.md','HASIL_NOTACOPY_QA_0_1_8.csv','RANCANGAN_NATIVE_BACKGROUND_SCHEDULER.md']
for(const file of docs)fs.copyFileSync('docs/'+file,out+'/'+file)
fs.writeFileSync(out+'/README.md','# NotaCopy QA 0.1.8\n\nMulai dari RILIS_QA_0_1_8.md lalu UJI_NOTACOPY_QA_0_1_8.md. Update tanpa uninstall/reset data. Kedua paket memuat source terbaru termasuk perubahan Antigravity dan scheduler native. Hasil perangkat/Google nyata tetap BELUM DIUJI; build bukan penerimaan QA.\n')
console.log(JSON.stringify({out,artifacts,asset,css,sourceFiles:inputs.length},null,2))
