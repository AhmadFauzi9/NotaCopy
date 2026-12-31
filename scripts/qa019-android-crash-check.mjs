import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const adb='C:/Users/Jipau/AppData/Local/Android/Sdk/platform-tools/adb.exe',pkg='id.notacopy.app.goal04qa',run=args=>execFileSync(adb,args,{encoding:'utf8',timeout:15000,maxBuffer:3000000}),pid=run(['shell','pidof',pkg]).trim()
assert.match(pid,/^\d+$/)
const log=run(['logcat','-d','-b','crash','--pid='+pid,'-v','brief']),fatal=(log.match(/FATAL EXCEPTION|Fatal signal|Abort message/g)??[]).length
const versionCode=Number(run(['shell','dumpsys','package',pkg]).match(/versionCode=(\d+)/)?.[1]);assert.ok(versionCode>=1011)
const result={at:new Date().toISOString(),versionCode,pid:Number(pid),status:fatal?'FAIL':'PASS_PERANGKAT_ANDROID',fatalRecordsForCurrentPid:fatal,scope:'current installed Android process alive and crash buffer for its PID; not proof across every historical process',rawSensitiveLogsSaved:false}
fs.writeFileSync(`src-tauri/target/qa019-independent/android-code${versionCode}-crash-summary.json`,JSON.stringify(result,null,2));assert.equal(fatal,0);console.log(JSON.stringify(result))
