import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import crypto from 'node:crypto'
const out='src-tauri/target/qa019-independent',adb='C:/Users/Jipau/AppData/Local/Android/Sdk/platform-tools/adb.exe'
const run=(args)=>execFileSync(adb,args,{timeout:20000,encoding:'utf8'})
const device={at:new Date().toISOString(),model:run(['shell','getprop','ro.product.model']).trim(),android:run(['shell','getprop','ro.build.version.release']).trim(),abi:run(['shell','getprop','ro.product.cpu.abilist']).trim(),package:run(['shell','dumpsys','package','id.notacopy.app.goal04qa']).split('\n').filter(l=>/versionCode=|versionName=|firstInstallTime=|lastUpdateTime=/.test(l)).map(l=>l.trim()),apkSha256:crypto.createHash('sha256').update(fs.readFileSync(out+'/android-installed-code1011.apk')).digest('hex'),certificateSha1:'D2:2F:29:F0:40:B5:72:EC:AD:95:51:83:36:5E:81:A6:F1:25:31:8A',scope:'read-only physical device; no install, no app restart, no data/account/schedule changes'}
const image=execFileSync(adb,['exec-out','screencap','-p'],{timeout:20000,maxBuffer:15000000})
if(!image.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw new Error('Screenshot bukan PNG')
fs.writeFileSync(out+'/android-native-screen.png',image)
fs.writeFileSync(out+'/android-physical-evidence.json',JSON.stringify(device,null,2))
console.log(JSON.stringify({model:device.model,android:device.android,package:device.package,screenshotBytes:image.length,scope:device.scope}))
