import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'

const out='src-tauri/target/qa-delivery/qa-0.1.6-2026-12-30'
const frozen='src-tauri/target/qa016/frontend'
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase()
const previous=JSON.parse(fs.readFileSync('docs/QA_0_1_5_MANIFEST.json','utf8'))
const windowsConfig=JSON.parse(fs.readFileSync('src-tauri/tauri.driveqa.conf.json','utf8'))
const androidConfig=JSON.parse(fs.readFileSync('src-tauri/tauri.android-driveqa.conf.json','utf8'))
const production=JSON.parse(fs.readFileSync('src-tauri/tauri.conf.json','utf8'))
assert.equal(windowsConfig.identifier,previous.artifacts.windows.identifier)
assert.equal(production.identifier,'id.notacopy.app')
assert.equal(production.version,'0.1.0')
assert.equal(windowsConfig.version,'0.1.6')
assert.equal(androidConfig.version,'0.1.6')
assert.ok(androidConfig.bundle.android.versionCode>previous.androidVersionCode)
fs.mkdirSync(out+'/diagnostics',{recursive:true})
const inputs=JSON.parse(fs.readFileSync('src-tauri/target/qa016/source-input-sha256.json','utf8'))
for(const input of inputs)assert.equal(hash(input.file).toLowerCase(),input.sha256,'Source changed after freeze: '+input.file)
const asset=fs.readFileSync(frozen+'/index.html','utf8').match(/assets\/(index-[^" ]+\.js)/)?.[1]
assert.ok(asset)
assert.ok(fs.readFileSync('src-tauri/target/release/notacopy.exe').includes(Buffer.from(asset)),'Windows embeds frozen frontend')
const verification=JSON.parse(fs.readFileSync('src-tauri/target/qa016-android-verification.json','utf8').replace(/^\uFEFF/,''))
assert.equal(verification.frontendAsset,asset)
assert.equal(verification.signature,'PASS')
assert.equal(verification.package,'id.notacopy.app.goal04qa')
assert.equal(verification.version,'0.1.6')
assert.equal(verification.versionCode,1007)
const windowsVerification=JSON.parse(fs.readFileSync('src-tauri/target/qa016-windows-verification.json','utf8').replace(/^\uFEFF/,''))
assert.equal(windowsVerification.ProductVersion,'0.1.6')
assert.equal(windowsVerification.FileVersion,'0.1.6')
const sourceCommit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()
assert.equal(execFileSync('git',['diff','--name-only','HEAD','--','src-tauri/src'],{encoding:'utf8'}).trim(),'','Baseline Rust evidence requires unchanged Rust source')
const artifacts={
 windows:{source:'src-tauri/target/release/bundle/nsis/NotaCopy Drive QA_0.1.6_x64-setup.exe',file:'NotaCopy-Drive-QA-0.1.6-Windows-x64-setup.exe',version:'0.1.6',identifier:'id.notacopy.driveqa',architecture:'x64',authenticode:'NotSigned'},
 android:{source:'src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk',file:'NotaCopy-Drive-QA-0.1.6-Android-arm64-code1007.apk',version:'0.1.6',versionCode:1007,identifier:'id.notacopy.app.goal04qa',architecture:'ARM64',certificateSha1:'D2:2F:29:F0:40:B5:72:EC:AD:95:51:83:36:5E:81:A6:F1:25:31:8A'},
}
for(const a of Object.values(artifacts)){fs.copyFileSync(a.source,out+'/'+a.file);delete a.source;a.bytes=fs.statSync(out+'/'+a.file).size;a.sha256=hash(out+'/'+a.file)}
const logs=['typecheck','lint','vitest','baseline-rust','frontend','business-web','business-dark','oauth-web','bottom-actions','feedback','smart-dark','price-dark','settings-web','services-web','back-draft','windows-build','android-build']
for(const name of logs){const bytes=fs.readFileSync(`src-tauri/target/qa016-${name}.log`);const text=bytes.toString(bytes[0]===0xff&&bytes[1]===0xfe?'utf16le':'utf8').replace(/^\uFEFF/,'');fs.writeFileSync(`${out}/diagnostics/${name}.log`,text)}
for(const [file,pattern]of [['vitest',/393 passed/],['baseline-rust',/67 passed; 0 failed; 1 ignored/]])assert.match(fs.readFileSync(`${out}/diagnostics/${file}.log`,'utf8'),pattern)
for(const name of ['AUDIT_STABILITAS_QA_0_1_6.md','UJI_NOTACOPY_QA_0_1_6.md','HASIL_NOTACOPY_QA_0_1_6.csv'])fs.copyFileSync('docs/'+name,out+'/'+name)
fs.copyFileSync('src-tauri/target/qa016/source-input-sha256.json',out+'/source-input-sha256.json')
fs.copyFileSync('src-tauri/target/qa016-android-verification.json',out+'/diagnostics/android-verification.json')
fs.copyFileSync('src-tauri/target/qa016-windows-verification.json',out+'/diagnostics/windows-verification.json')
fs.cpSync(frozen,out+'/frontend',{recursive:true})
for(const folder of ['qa016-audit'])if(fs.existsSync('artifacts/'+folder))fs.cpSync('artifacts/'+folder,out+'/previews/'+folder,{recursive:true})
const manifest={createdAt:new Date().toISOString(),qaVersion:'0.1.6',androidVersionCode:1007,sourceBaseCommit:sourceCommit,includesUncommittedChanges:true,baselineQa:'0.1.5',sourceFilesSha256:'source-input-sha256.json',frontendAsset:asset,artifacts,automated:{typecheck:'PASS',lint:'PASS',vitest:'393 PASS / 53 files',rustHostWindowsX64:'67 PASS / 1 Credential Manager ignored; Rust source unchanged from baseline run',concurrency:'4 PASS shared Rust engine on host Windows, isolated SQLite',browserBusiness:'PASS 320/399/768/1440 light; 399/1440 dark',browserOAuth:'PASS mock Windows/Android adapters 399/768/1440',bottomActions:'30 PASS browser geometry variants; normal tap/click, not Android native',settingsSaveFeedback:'12 PASS real component cases with isolated persistence failures',settings:'PASS browser with mocked native printer list',nativePackaging:'PASS Windows x64 + Android ARM64'},manualNative:'NOT VERIFIED; use 41 rows in manual CSV',productionIdentityChanged:false,resetOrUninstallPerformed:false,realGoogleAccountUsedForThisBuild:false,physicalPrinterVerified:false,warnings:['Windows installer unsigned; OS reputation warnings may remain','Android QA uses existing QA/debug signing identity; not a production package','Installed native update, real OAuth, physical print/margins and Android touch require manual results','Stage 2 Windows Task Scheduler/Android WorkManager not implemented or approved','Device tests remain unverified; simulated browser tap is not Android runtime evidence','Legacy permanently deleted drafts without tombstones cannot be identified retrospectively']}
const checksum=Object.values(artifacts).map(a=>a.sha256+'  '+a.file).join('\n')+'\n'
manifest.packageVerification={windowsVersion:windowsVerification.ProductVersion,androidVersion:verification.version,androidVersionCode:verification.versionCode,signature:verification.signature,zipAlignment16KB:verification.alignment16KB,elfAlignment16KB:verification.elfAlignment16KB,nativeDrive:verification.nativeDrive,tlsJni:verification.tlsJni,privateFileNames:verification.privateFileNames,matchingFrozenFrontend:'PASS',sourceInputsUnchanged:inputs.length}
manifest.stage='Stage 1 stability QA; Stage 2 awaiting owner acceptance and design approval'
manifest.fixedFindings=['A01 bottom controls covered by fixed bars','A02 failed settings save styled as success']
fs.writeFileSync(out+'/manifest.json',JSON.stringify(manifest,null,2)+'\n')
fs.writeFileSync(out+'/SHA256SUMS.txt',checksum)
fs.writeFileSync('docs/QA_0_1_6_MANIFEST.json',JSON.stringify(manifest,null,2)+'\n')
fs.writeFileSync('docs/SHA256SUMS_QA_0_1_6.txt',checksum)
// Keep documentation links valid both in docs/ and in the portable delivery folder.
for(const name of ['QA_0_1_6_MANIFEST.json','SHA256SUMS_QA_0_1_6.txt'])fs.copyFileSync('docs/'+name,out+'/'+name)
fs.writeFileSync(out+'/README.md','# NotaCopy Drive QA 0.1.6\n\nTahap1 stabilitas. Update di atas QA0.1.5 tanpa uninstall. Lihat AUDIT_STABILITAS_QA_0_1_6.md. Tahap2 belum dimulai. Windows x64; Android ARM64 code1007. Lihat UJI_NOTACOPY_QA_0_1_6.md dan isi CSV hasil per platform. Build berhasil bukan penerimaan native. File installer tetap lokal; source, panduan dan manifest dipublikasikan melalui GitHub.\n')
console.log(JSON.stringify({out,sourceCommit,artifacts},null,2))
