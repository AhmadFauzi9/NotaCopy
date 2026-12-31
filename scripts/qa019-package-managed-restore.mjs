import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
const folder='src-tauri/target/qa-delivery/qa-0.1.9-android-code1013-managed-restore-r5-2026-12-31'
const file='NotaCopy-QA-0.1.9-Android-ARM64-code1013-managed-restore-r5.apk'
const sha256=crypto.createHash('sha256').update(fs.readFileSync(`${folder}/${file}`)).digest('hex').toUpperCase()
assert.equal(sha256,'DA6032597C7D3318CB65027CF91E7654D63361161BF6C822332DE58EA14797CE')
const manifest={at:new Date().toISOString(),qaVersion:'0.1.9',revision:'r5-managed-restore-fix',platform:'Android ARM64',versionCode:1013,file,sha256,identifier:'id.notacopy.app.goal04qa',signingSha1:'D2:2F:29:F0:40:B5:72:EC:AD:95:51:83:36:5E:81:A6:F1:25:31:8A',frontend:{snapshot:'qa019-final-r3/frontend',js:'index-Cyxm1DsZ.js',css:'index-BZ6b4ssB.css'},changes:['Enable native Drive QA feature (r4)','Verify app-owned internal snapshots before history restore; external paths still require dialog grant'],databaseSchemaChanged:false,originalArtifactsPreserved:true,physicalDeviceRestore:'5 cycles passed; see android-managed-restore-code1013.json',schedulerRuntime:'BLOCKED: OS network policy; no successful closed-app execution proved',diagnostics:'src-tauri/target/qa019-independent',report:'docs/LAPORAN_PENGUJIAN_MANDIRI_CODEX_QA_0_1_9.md'}
fs.writeFileSync(`${folder}/QA_0_1_9_R5_MANIFEST.json`,JSON.stringify(manifest,null,2)+'\n')
fs.writeFileSync(`${folder}/SHA256SUMS_R5.txt`,`${sha256}  ${file}\n`)
console.log('PASS r5 checksum and distinct manifest; original artifacts retained')
