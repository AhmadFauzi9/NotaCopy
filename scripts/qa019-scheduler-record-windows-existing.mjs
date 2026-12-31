import fs from 'node:fs'
import {chromium} from 'playwright'
const out='src-tauri/target/qa019-independent/scheduler-second',baseline=JSON.parse(fs.readFileSync(`${out}/windows-current-baseline.json`,'utf8')),b=await chromium.connectOverCDP('http://127.0.0.1:9239',{timeout:10000})
try{
 const p=b.contexts()[0].pages()[0],drive=action=>p.evaluate(action=>window.__TAURI_INTERNALS__.invoke('native_drive',{action}),action),s=await drive('scheduleStatus'),h=await drive('history')
 const r={at:new Date().toISOString(),version:'0.1.9 Windows r4',originalConfig:baseline.schedule.config,testConfig:s.config,nextAt:s.nextAt,appReportsRegistered:s.background.registered,taskConfirmedByPowerShell:true,historyBeforeIds:h.files.map(f=>f.id),status:'NOT VERIFIED',manualUploadUsed:false,scope:'Natural Task Scheduler trial. Native registration status false conflicts with actual OS task; investigate encoding. No manual trigger.'}
 fs.writeFileSync(`${out}/windows-setup.json`,JSON.stringify(r,null,2));console.log(JSON.stringify({nextAt:r.nextAt,historyBefore:h.files.length,appReportsRegistered:r.appReportsRegistered}))
}finally{await b.close()}
