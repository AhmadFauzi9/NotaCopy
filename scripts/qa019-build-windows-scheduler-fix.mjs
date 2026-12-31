import fs from 'node:fs'
import crypto from 'node:crypto'
import {spawnSync} from 'node:child_process'
const out='src-tauri/target/qa019-independent/scheduler-second',files=['src-tauri/src/windows_background_scheduler.rs','src-tauri/tauri.driveqa.conf.json','src-tauri/target/qa019-final-r3/assets.conf.json']
const hashes=files.map(file=>({file,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')}));fs.writeFileSync(`${out}/windows-r6-build-inputs.json`,JSON.stringify({at:new Date().toISOString(),changes:'Windows task registration status recognizes omitted default Enabled=true; frontend frozen r3',files:hashes},null,2))
const r=spawnSync('cmd.exe',['/d','/s','/c','pnpm.cmd exec tauri build --config src-tauri/tauri.driveqa.conf.json --config src-tauri/target/qa019-final-r3/assets.conf.json --features drive-windows-qa --bundles nsis'],{encoding:'utf8',windowsHide:true,timeout:900000,maxBuffer:16000000})
fs.writeFileSync(`${out}/windows-r6-build.log`,(r.stdout??'')+(r.stderr??'')+(r.error?'\n'+String(r.error):''));fs.writeFileSync(`${out}/windows-r6-build-result.json`,JSON.stringify({at:new Date().toISOString(),exitCode:r.status,status:r.status===0?'PASS_AUTO':'FAIL'},null,2));console.log(JSON.stringify({exitCode:r.status,log:`${out}/windows-r6-build.log`}));if(r.status!==0)process.exitCode=1
