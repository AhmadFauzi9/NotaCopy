import fs from 'node:fs'
const root='src-tauri/target/qa019-stage-a-r8/android';fs.mkdirSync(root,{recursive:true})
const mappings=[['windows-seed','android-seed'],['windows-functional','android-functional'],['native-catalog','android-catalog'],['native-smart','android-smart'],['piutang','android-piutang'],['native-soak','android-soak']]
for(const [from,to]of mappings){
 let code=fs.readFileSync(`scripts/qa019-stage-a-${from}.mjs`,'utf8')
 code=code.replace("import {chromium} from 'playwright'","import {connectAndroidQa} from './qa019-android-cdp.mjs'")
 code=code.replace(/await chromium.connectOverCDP\('http:\/\/127\.0\.0\.1:9239'(?:,\{timeout:\d+\})?\)/g,'await connectAndroidQa()')
 code=code.split('\n').map(line=>line.includes('plugin:path|resolve_directory')?" assert.match(await call('plugin:path|resolve_directory',{directory:13}),/id\\.notacopy\\.app\\.goal04qa/)":line).join('\n')
 code=code.replaceAll("'src-tauri/target/qa019-stage-a-r8'","'"+root+"'").replaceAll('PASS_NATIVE_WINDOWS','PASS_PERANGKAT_ANDROID').replaceAll('Windows QA r8','Android QA code1015 r8').replaceAll('installed Windows r8','physical Android r8').replaceAll('Windows QA ','Android QA ')
 code=code.replaceAll("await p.setViewportSize({width:399,height:900});",'')
 code=code.replaceAll('windows-','android-')
 fs.writeFileSync(`scripts/qa019-stage-a-${to}.mjs`,code)
}
console.log(JSON.stringify({harnesses:mappings.length,scope:'Physical Android via current app WebView/native IPC; no viewport emulation'}))
