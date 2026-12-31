import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const xml=execFileSync('C:/Users/Jipau/AppData/Local/Android/Sdk/platform-tools/adb.exe',['shell','cat','/data/local/tmp/notacopy-qa-login-ui.xml'],{encoding:'utf8',timeout:10000}),values=[...xml.matchAll(/(?:text|content-desc)="([^"]*)"/g)].map(m=>m[1]).filter(t=>/google|akun|account|access|denied|403|testing|developer|penguji|batal|cancel|hubung/i.test(t)).map(t=>t.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,'[email]'))
const r={at:new Date().toISOString(),packages:[...new Set([...xml.matchAll(/package="([^"]*)"/g)].map(m=>m[1]))],labels:[...new Set(values)]};fs.writeFileSync('src-tauri/target/qa019-independent/android-login-ui-sanitized.json',JSON.stringify(r,null,2));console.log(JSON.stringify(r,null,2))
