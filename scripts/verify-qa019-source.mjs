import fs from 'node:fs'
import crypto from 'node:crypto'
const list=JSON.parse(fs.readFileSync('src-tauri/target/qa019-final-r3/source-input-sha256.json','utf8'))
const changed=list.filter(e=>crypto.createHash('sha256').update(fs.readFileSync(e.file)).digest('hex')!==e.sha256)
fs.writeFileSync('src-tauri/target/qa019/source-integrity.json',JSON.stringify({count:list.length,changed},null,2));if(changed.length){console.log(changed.map(e=>e.file));process.exitCode=1}else console.log(`PASS ${list.length} frozen source files unchanged`)
