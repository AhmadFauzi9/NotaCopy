import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
const path='src-tauri/target/qa019/android-verification-with-warnings.log',b=fs.readFileSync(path),text=b.toString(b[0]===255&&b[1]===254?'utf16le':'utf8').replace(/^\uFEFF/,'')
const result=JSON.parse(text.slice(text.indexOf('{')))
assert.equal(result.signature,'PASS');assert.equal(crypto.createHash('sha256').update(fs.readFileSync(result.file)).digest('hex').toUpperCase(),result.sha256)
fs.writeFileSync('src-tauri/target/qa019/android-verification.json',JSON.stringify(result,null,2))
console.log('Verified APK unchanged; normalized JSON separated from Java warnings')
