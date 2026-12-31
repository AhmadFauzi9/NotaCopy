import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const adb='C:/Users/Jipau/AppData/Local/Android/Sdk/platform-tools/adb.exe',out=process.argv[2]??'src-tauri/target/qa019-independent/scheduler-second',run=args=>execFileSync(adb,args,{encoding:'utf8',timeout:15000,maxBuffer:15000000}),samples=[]
if(!/^src-tauri\/target\/qa019-independent\/scheduler-(second|third)$/.test(out))throw new Error('Invalid diagnostics directory');fs.mkdirSync(out,{recursive:true})
const temperatures=text=>[...text.matchAll(/Temperature\{mValue=([\d.]+), mType=\d+, mName=([^,}]+), mStatus=(\d+)\}/g)].map(m=>({sensor:m[2],celsius:Number(m[1]),status:Number(m[3])}))
for(let i=0;i<3;i++){
 const text=run(['shell','dumpsys','thermalservice']),battery=run(['shell','dumpsys','battery']),jobs=run(['shell','dumpsys','jobscheduler'])
 samples.push({at:new Date().toISOString(),thermalStatus:Number(text.match(/^Thermal Status: (\d+)/m)?.[1]),isStatusOverride:/IsStatusOverride: true/.test(text),cachedTemperatures:temperatures(text.split('Cached temperatures:')[1]?.split('HAL Ready:')[0]??''),currentHalTemperatures:temperatures(text.split('Current temperatures from HAL:')[1]?.split('Current cooling devices from HAL:')[0]??''),batteryServiceCelsius:Number(battery.match(/^\s*temperature: (\d+)/m)?.[1])/10,schedulerThermalThrottling:/In thermal throttling\?: true/.test(jobs),readOnly:true})
 if(i<2)await new Promise(resolve=>setTimeout(resolve,3000))
}
const severityMismatch=samples.some(s=>s.currentHalTemperatures.length>0&&Math.max(...s.currentHalTemperatures.map(t=>t.status))!==s.thermalStatus),restricted=samples.some(s=>s.schedulerThermalThrottling)
const result={at:new Date().toISOString(),scope:'Read-only thermal comparison; probe performs no reset, override, reboot or security change',samples,severityMismatch,schedulerRestrictionObserved:restricted,conclusion:severityMismatch?'Current HAL severity differs from cached/aggregate thermal-service status. Actual overheating is not established; cause of inconsistency is not yet verified.':restricted?'Scheduler reports thermal restriction; inspect individual samples before attributing it to physical overheating.':'Aggregate thermal severity agrees with current HAL severity; JobScheduler thermal restriction is not observed in these samples.'}
fs.writeFileSync(`${out}/android-thermal-recheck.json`,JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2))
