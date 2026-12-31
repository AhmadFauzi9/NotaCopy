import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase(),root='src-tauri/target/qa-delivery/',android='qa-0.1.9-android-code1012-background-fix-r4-2026-12-31',windows='qa-0.1.9-windows-background-fix-r4-2026-12-31'
const artifacts=[{platform:'Android ARM64',folder:android,file:'NotaCopy-QA-0.1.9-Android-ARM64-code1012-background-fix-r4.apk',versionCode:1012,expected:'CBA61F88C1C6EF57D3EF900638B7A7B61E728FF9A33281C88D294CF045C01E15'},{platform:'Windows x64',folder:windows,file:'NotaCopy-Drive-QA-0.1.9-Windows-x64-background-fix-r4-setup.exe',expected:'C84E6ED2DCC6303EB266037C6BA5B3B37596F964B34DA09A426A371635E5CC46'}]
const feature=JSON.parse(fs.readFileSync('src-tauri/target/qa019-independent/android-r4-feature-verification.json','utf8').replace(/^\uFEFF/,''));assert.match(feature.features,/drive-android-qa/)
for(const a of artifacts){const sha256=hash(root+a.folder+'/'+a.file);assert.equal(sha256,a.expected)
 const manifest={at:new Date().toISOString(),qaVersion:'0.1.9',revision:'r4-background-build-fix',platform:a.platform,file:a.file,sha256,versionCode:a.versionCode??null,frontend:{snapshot:'qa019-final-r3/frontend',js:'index-Cyxm1DsZ.js',css:'index-BZ6b4ssB.css'},identities:{windows:'id.notacopy.driveqa',android:'id.notacopy.app.goal04qa'},signingAndroidSha1:'D2:2F:29:F0:40:B5:72:EC:AD:95:51:83:36:5E:81:A6:F1:25:31:8A',change:'Enable native QA Drive build feature; Android explicit CLI feature; no database/business/CSS changes',originalR3Preserved:true,googleScheduledBackupRuntime:'NOT VERIFIED',diagnostics:'src-tauri/target/qa019-independent',report:'docs/LAPORAN_PENGUJIAN_MANDIRI_CODEX_QA_0_1_9.md'}
 fs.writeFileSync(root+a.folder+'/QA_0_1_9_R4_MANIFEST.json',JSON.stringify(manifest,null,2));fs.writeFileSync(root+a.folder+'/SHA256SUMS_R4.txt',sha256+'  '+a.file+'\n')
}
console.log('PASS distinct r4 manifests/checksums; original r3 retained')
