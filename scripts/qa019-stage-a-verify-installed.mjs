import fs from 'node:fs'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
const root='src-tauri/target/qa019-stage-a-r8'
const raw=fs.readFileSync('src-tauri/target/qa-delivery/qa-0.1.9-r8-code1015-2027-01-02/notacopy-qa019-r8.exe')
const installed=fs.readFileSync('C:/Users/Jipau/AppData/Local/NotaCopy-Scheduler-QA019/notacopy.exe')
const marker=Buffer.from('_BUNDLE_TYPE_VAR_UNK'),offset=raw.indexOf(marker)
assert.ok(offset>=0);assert.equal(raw.indexOf(marker,offset+1),-1)
const expected=Buffer.from(raw);expected.write('_BUNDLE_TYPE_VAR_NSS',offset,'ascii')
assert.ok(expected.equals(installed),'Perbedaan selain penanda NSIS; jangan jalankan')
const result={at:new Date().toISOString(),status:'PASS_AUTO',installerExitCode:0,installedSha256:crypto.createHash('sha256').update(installed).digest('hex'),rawSha256:crypto.createHash('sha256').update(raw).digest('hex'),onlyDifference:'Tauri bundle marker UNK -> NSS',offset,otherBytesIdentical:true}
fs.writeFileSync(root+'/windows-install.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result))
