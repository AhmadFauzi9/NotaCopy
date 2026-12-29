import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const out='src-tauri/target/qa-delivery/qa-0.1.4-single-door-2026-12-29'
const frozen='src-tauri/target/qa014-frozen-dist'
const asset=fs.readFileSync(frozen+'/index.html','utf8').match(/assets\/(index-[^" ]+\.js)/)?.[1]
assert.ok(asset)
const exe='src-tauri/target/release/notacopy.exe'
assert.ok(fs.readFileSync(exe).includes(Buffer.from(asset)),'Windows executable must embed frozen frontend')
const apkVerification=JSON.parse(fs.readFileSync(out+'/diagnostics/android-verification.json','utf8').replace(/^\uFEFF/,''))
assert.equal(apkVerification.frontendAsset,asset)
assert.equal(apkVerification.signature,'PASS')
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase()
const artifacts={
 windows:{source:'src-tauri/target/release/bundle/nsis/NotaCopy Drive QA_0.1.4_x64-setup.exe',file:'NotaCopy-Drive-QA-0.1.4-Windows-x64-setup.exe',version:'0.1.4',identifier:'id.notacopy.driveqa',architecture:'x64',authenticode:'NotSigned'},
 android:{source:'src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk',file:'NotaCopy-Drive-QA-0.1.4-Android-arm64-code1005.apk',version:'0.1.4',versionCode:1005,identifier:'id.notacopy.app.goal04qa',architecture:'ARM64',certificateSha1:'D2:2F:29:F0:40:B5:72:EC:AD:95:51:83:36:5E:81:A6:F1:25:31:8A'},
}
for(const artifact of Object.values(artifacts)){fs.copyFileSync(artifact.source,out+'/'+artifact.file);artifact.bytes=fs.statSync(out+'/'+artifact.file).size;artifact.sha256=hash(out+'/'+artifact.file);delete artifact.source}
for(const name of ['PERBAIKAN_QA_0_1_4.md','UJI_NOTACOPY_QA_0_1_4.md','HASIL_NOTACOPY_QA_0_1_4.csv'])fs.copyFileSync('docs/'+name,out+'/'+name)
for(const file of ['qa014-rust-final.log','qa014-vitest-final.log','qa014-business-web.log','qa014-business-web-dark.log','qa014-oauth-web.log','qa014-frozen-frontend-build.log','qa014-windows-package-build.log','qa014-android-package-build.log'])fs.copyFileSync('src-tauri/target/'+file,out+'/diagnostics/'+file)
for(const width of [399,1440])for(const [dir,prefix]of [['web','light'],['web-dark','dark']])for(const subject of ['transactions','payment','cancellation']){const p=`artifacts/qa014-business/${dir}/${subject}-${width}.png`;if(fs.existsSync(p))fs.copyFileSync(p,`${out}/previews/${prefix}-${subject}-${width}.png`)}
const source=out+'/source-related-tests';fs.mkdirSync(source,{recursive:true})
fs.cpSync('src-tauri/target/qa014-frozen-source/src',source+'/src',{recursive:true})
fs.cpSync('src-tauri/target/qa014-frozen-source/src-tauri',source+'/src-tauri',{recursive:true})
for(const p of ['src-tauri/Cargo.toml','src-tauri/Cargo.lock','src-tauri/tauri.conf.json','src-tauri/tauri.driveqa.conf.json','src-tauri/tauri.android-driveqa.conf.json','src-tauri/gen/android/app/build.gradle.kts','src-tauri/gen/android/app/src/main/java/id/notacopy/app/GoogleDriveAuthPlugin.kt','package.json','pnpm-lock.yaml','vite.config.ts','scripts/qa014-business-web-smoke.mjs','scripts/qa014-business-fixture.ts','scripts/qa014-business-oauth-smoke.mjs']){fs.mkdirSync(path.dirname(source+'/'+p),{recursive:true});fs.cpSync(p,source+'/'+p,{recursive:true})}
fs.cpSync(frozen,out+'/frontend',{recursive:true});fs.copyFileSync('src-tauri/target/qa014-frozen-assets.conf.json',out+'/diagnostics/frozen-assets-config.json')
const inputs=[];function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory())walk(p);else inputs.push({file:path.relative(source,p).replaceAll('\\','/'),sha256:hash(p)})}}walk(source)
fs.writeFileSync(out+'/source-input-sha256.json',JSON.stringify(inputs,null,2))
const manifest={createdAt:new Date().toISOString(),qaVersion:'0.1.4',androidVersionCode:1005,previousQa:'0.1.3 / earlier 0.1.4 code1004',productionVersionUnchanged:'0.1.0',sourceCommit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),includesUncommittedChanges:true,frozenFrontendCapturedAt:fs.readFileSync('src-tauri/target/qa014-frozen-source/captured-at.txt','utf8'),frontendAsset:asset,artifacts,automated:{vitest:{passed:393,files:53},rustHostWindowsX64:{passed:67,ignored:1},backupConcurrency:'4 PASS host shared engine; native installed runtime NOT VERIFIED',typecheck:'PASS',lint:'PASS',frontendBuild:'PASS with existing chunk warning',browserBusiness:'PASS 320/399/768/1440 light +399/1440 dark',browserOAuth:'PASS isolated Windows/Android adapter 399/768/1440'},manualNative:'NOT VERIFIED; acceptance pending owner',dataSafety:'No reset/uninstall/real account/database access; update identity retained',warnings:['Windows Authenticode unsigned','Android linker required authorized execution outside sandbox','Historical Sisa screenshot cause not reproduced from available source/data','Legacy purged drafts without persistent deletion evidence cannot be identified retrospectively'],sourceSnapshot:'source-related-tests; frontend source frozen; native source and tests included, no credentials/database/keystore'}
fs.writeFileSync(out+'/manifest.json',JSON.stringify(manifest,null,2))
fs.writeFileSync(out+'/SHA256SUMS.txt',Object.values(artifacts).map(a=>a.sha256+'  '+a.file).join('\n')+'\n')
fs.writeFileSync(out+'/README.md','# NotaCopy QA 0.1.4 — revisi satu pintu\n\nBuild QA siap diuji, belum diterima pengguna. Update di atas QA lama, jangan uninstall. Android code1005; identitas dan sertifikat tetap.\n\n- UJI_NOTACOPY_QA_0_1_4.md: langkah uji manual15 skenario.\n- HASIL_NOTACOPY_QA_0_1_4.csv:30 baris Windows/Android, belum diuji.\n- PERBAIKAN_QA_0_1_4.md: perubahan, batas dan hasil otomatis.\n- manifest.json dan SHA256SUMS.txt: versi/hash installer.\n- previews/: web desktop/ponsel.\n- source-related-tests/: source terkait dan tes konkurensi; tanpa secret/database/keystore.\n- frontend/: aset beku yang sama untuk kedua paket.\n\nWindows unsigned dapat tetap menampilkan SmartScreen. Keberhasilan build bukan bukti perangkat/Google nyata telah lulus.\n')
console.log(JSON.stringify({out,frontendAsset:asset,artifacts},null,2))
