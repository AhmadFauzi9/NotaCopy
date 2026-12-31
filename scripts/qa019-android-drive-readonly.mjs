import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.connectOverCDP('http://127.0.0.1:9244')
try {
  const page=browser.contexts()[0].pages()[0]
  const result=await page.evaluate(async()=>{
    const invoke=window.__TAURI_INTERNALS__?.invoke
    if(!invoke)throw new Error('Native bridge tidak ditemukan')
    const scope=await invoke('plugin:path|resolve_directory',{directory:13})
    if(!scope.includes('id.notacopy.app.goal04qa'))throw new Error('Paket bukan QA')
    return {at:new Date().toISOString(),url:location.origin,version:await invoke('plugin:app|version'),qaScope:true,drive:await invoke('native_drive',{action:'available'})}
  })
  assert.equal(result.version,'0.1.9')
  fs.writeFileSync('src-tauri/target/qa019-independent/android-drive-readonly.json',JSON.stringify(result,null,2))
  console.log(JSON.stringify(result,null,2))
} finally {await browser.close()}
