import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-independent/scheduler-third',file='docs/QA_0_1_9_ANDROID_SCHEDULER_FINAL_MANIFEST.json',m=JSON.parse(fs.readFileSync(file,'utf8')),hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'),result=JSON.parse(fs.readFileSync(`${out}/android-runtime-verified.json`,'utf8')),cleanup=JSON.parse(fs.readFileSync(`${out}/android-cleanup-os.json`,'utf8'))
assert.equal(result.status,'PASS_SCHEDULER_RUNTIME');assert.equal(cleanup.remainingOsJobs,0)
const proof=`${out}/android-cleanup-os.json`;if(!m.evidence.some(e=>e.file===proof))m.evidence.push({file:proof,sha256:hash(proof)})
const docs=['HASIL_SCHEDULER_ANDROID_SETELAH_RESTART_QA_0_1_9.md','KOREKSI_DIAGNOSIS_THERMAL_ANDROID_QA_0_1_9.md','HASIL_UJI_QA_0_1_9.csv','LAPORAN_UJI_SCHEDULER_TERTUTUP_QA_0_1_9.md','LAPORAN_PENGUJIAN_MANDIRI_CODEX_QA_0_1_9.md','PANDUAN_LANJUTAN_QA_MANDIRI_0_1_9.md'];m.documents=docs.map(file=>({file,sha256:hash(`docs/${file}`)}));m.cleanupOsJobs=0;m.updatedAt=new Date().toISOString();fs.writeFileSync(file,JSON.stringify(m,null,2)+'\n')
for(const parent of ['qa-0.1.9-android-code1013-managed-restore-r5-2026-12-31','qa-0.1.9-windows-scheduler-status-fix-r6-2026-12-31']){
 const target=`src-tauri/target/qa-delivery/${parent}/scheduler-final`;fs.mkdirSync(target,{recursive:true});for(const name of docs)fs.copyFileSync(`docs/${name}`,`${target}/${name}`);fs.copyFileSync(file,`${target}/QA_0_1_9_ANDROID_SCHEDULER_FINAL_MANIFEST.json`);fs.writeFileSync(`${target}/SHA256SUMS_DOCUMENTS.txt`,m.documents.map(d=>`${d.sha256.toUpperCase()}  ${d.file}`).join('\n')+'\n')
}
for(const e of m.evidence)assert.equal(hash(e.file),e.sha256);for(const d of m.documents)assert.equal(hash(`docs/${d.file}`),d.sha256)
console.log(JSON.stringify({status:result.status,evidenceHashesVerified:m.evidence.length,documentHashesVerified:m.documents.length,remainingAndroidJobs:cleanup.remainingOsJobs,previousDeliveriesRetained:true,newApkBuilt:false}))
