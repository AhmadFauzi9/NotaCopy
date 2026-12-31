import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
const out=process.argv[2]??'src-tauri/target/qa019-independent/scheduler-second',minutes=Number(process.argv[3]??15),deadline=Date.now()+minutes*60000;let previous=''
if(!Number.isInteger(minutes)||minutes<1||minutes>30)throw new Error('Invalid observation window')
if(!/^src-tauri\/target\/qa019-independent\/scheduler-(second|third)$/.test(out))throw new Error('Invalid diagnostics directory')
while(Date.now()<deadline){
 if(fs.existsSync(`${out}/android-stop-watch`))break
 const p=spawnSync(process.execPath,['scripts/qa019-scheduler-observe-android.mjs',out],{encoding:'utf8',timeout:45000,maxBuffer:2000000});if(p.status!==0){console.log('Probe unavailable; see next observation');break}
 const rows=JSON.parse(fs.readFileSync(`${out}/android-probes.json`,'utf8')),r=rows.at(-1),status=JSON.stringify({schedule:r.schedule?.status,receipt:r.receipt?.status,thermal:r.thermal?.[0],processAlive:r.appProcessAlive})
 if(status!==previous){console.log(JSON.stringify({at:r.at,...JSON.parse(status)}));previous=status}
 if(r.schedule?.verified?.at>=Date.parse(JSON.parse(fs.readFileSync(`${out}/android-setup.json`,'utf8')).at)/1000&&r.receipt?.ok&&r.receipt?.status==='verified'){console.log('Natural Android backup verified receipt observed; no app launch/forced job used');break}
 await new Promise(resolve=>setTimeout(resolve,30000))
}
console.log('Android natural observation window ended')
