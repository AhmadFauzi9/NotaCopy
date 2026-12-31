import fs from 'node:fs'
import crypto from 'node:crypto'
const folder='src-tauri/target/qa-delivery/qa-0.1.9-windows-scheduler-status-fix-r6-2026-12-31',manifestFile=`${folder}/QA_0_1_9_R6_MANIFEST.json`,checkpoint='src-tauri/target/qa019-independent/scheduler-third',hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')
fs.mkdirSync(checkpoint,{recursive:true});if(!fs.existsSync(`${checkpoint}/r6-manifest-before-thermal-correction.json`))fs.copyFileSync(manifestFile,`${checkpoint}/r6-manifest-before-thermal-correction.json`)
const manifest=JSON.parse(fs.readFileSync(manifestFile,'utf8'))
for(const file of ['LAPORAN_UJI_SCHEDULER_TERTUTUP_QA_0_1_9.md','KOREKSI_DIAGNOSIS_THERMAL_ANDROID_QA_0_1_9.md']){
 if(fs.existsSync(`${folder}/${file}`)&&!fs.existsSync(`${checkpoint}/before-correction-${file}`))fs.copyFileSync(`${folder}/${file}`,`${checkpoint}/before-correction-${file}`)
 fs.copyFileSync(`docs/${file}`,`${folder}/${file}`);const entry={file,sha256:hash(`docs/${file}`)},i=manifest.documentHashes.findIndex(e=>e.file===file);if(i<0)manifest.documentHashes.push(entry);else manifest.documentHashes[i]=entry
}
const file='src-tauri/target/qa019-independent/scheduler-second/android-thermal-recheck.json';if(!manifest.evidenceHashes.some(e=>e.file===file))manifest.evidenceHashes.push({file,sha256:hash(file)})
manifest.androidThermalClarification={at:new Date().toISOString(),runtimeStatusUnchanged:'BLOCKED',currentSensorStatus:0,cachedThermalStatus:3,actualOverheating:'NOT ESTABLISHED',causeOfMismatch:'NOT VERIFIED',reference:'KOREKSI_DIAGNOSIS_THERMAL_ANDROID_QA_0_1_9.md'}
fs.writeFileSync(manifestFile,JSON.stringify(manifest,null,2)+'\n');fs.copyFileSync(manifestFile,'docs/QA_0_1_9_SCHEDULER_RETEST_MANIFEST.json');fs.writeFileSync(`${folder}/SHA256SUMS_REPORTS_R6.txt`,manifest.documentHashes.map(e=>`${e.sha256.toUpperCase()}  ${e.file}`).join('\n')+'\n');console.log('Recorded thermal interpretation correction; binaries and runtime results unchanged; prior report/manifest checkpoint preserved')
