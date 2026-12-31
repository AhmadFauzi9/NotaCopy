import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-independent/scheduler-second',folder='src-tauri/target/qa-delivery/qa-0.1.9-windows-scheduler-status-fix-r6-2026-12-31',hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase()
assert.equal(JSON.parse(fs.readFileSync(`${out}/windows-r6-build-result.json`,'utf8')).exitCode,0)
const inputs=JSON.parse(fs.readFileSync(`${out}/windows-r6-build-inputs.json`,'utf8'));for(const e of inputs.files)assert.equal(hash(e.file).toLowerCase(),e.sha256)
fs.mkdirSync(folder,{recursive:true})
const mappings=[['src-tauri/target/release/bundle/nsis/NotaCopy Drive QA_0.1.9_x64-setup.exe','NotaCopy-Drive-QA-0.1.9-Windows-x64-scheduler-status-fix-r6-setup.exe'],['src-tauri/target/release/notacopy.exe','notacopy-qa019-r6.exe']]
const artifacts=mappings.map(([source,file])=>{const target=`${folder}/${file}`;if(fs.existsSync(target))assert.equal(hash(target),hash(source));else fs.copyFileSync(source,target);return {file,sha256:hash(target),bytes:fs.statSync(target).size}})
const manifest={generatedAt:new Date().toISOString(),version:'0.1.9',revision:'r6-windows-scheduler-status',platform:'Windows x64',identifier:'id.notacopy.driveqa',artifacts,frontend:{snapshot:'qa019-final-r3/frontend',js:'index-Cyxm1DsZ.js',css:'index-BZ6b4ssB.css'},change:'Recognize omitted default Enabled=true in Windows task XML; status/idempotent-registration check only',schemaChanged:false,taskTriggersOrSecurityChanged:false,previousArtifactsRetained:true,r4NaturalScheduler:'PASS_SCHEDULER_RUNTIME; see scheduler-second/windows-runtime-verified.json',r6NaturalScheduler:'NOT VERIFIED until installed retest',sourceInputs:inputs.files,diagnostics:out}
fs.writeFileSync(`${folder}/QA_0_1_9_R6_MANIFEST.json`,JSON.stringify(manifest,null,2)+'\n');fs.writeFileSync(`${folder}/SHA256SUMS_R6.txt`,artifacts.map(a=>`${a.sha256}  ${a.file}`).join('\n')+'\n');console.log(JSON.stringify({folder,artifacts}))
