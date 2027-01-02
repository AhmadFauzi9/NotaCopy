import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {DatabaseSync, backup} from 'node:sqlite'

const root = path.resolve('src-tauri/target/qa019-stage-a-r8')
const appRoot = 'C:/Users/Jipau/AppData/Roaming/id.notacopy.driveqa'
assert.equal(process.env.USERNAME?.toLowerCase(), 'jipau', 'Jalankan sebagai pengguna pemilik instalasi QA')
fs.mkdirSync(root, {recursive:true})
const destination = path.join(root, 'windows-before-update.sqlite')
assert.ok(!fs.existsSync(destination), 'Snapshot awal tidak boleh ditimpa')
const db = new DatabaseSync(path.join(appRoot, 'notacopy.db'), {readOnly:true})
await backup(db, destination)
db.close()
const copy = new DatabaseSync(destination, {readOnly:true})
const tables = copy.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all()
const counts = Object.fromEntries(tables.map(({name}) => [name, copy.prepare('SELECT COUNT(*) AS n FROM "'+name.replaceAll('"','""')+'"').get().n]))
const integrity = copy.prepare('PRAGMA integrity_check').all()
const foreignKeys = copy.prepare('PRAGMA foreign_key_check').all()
copy.close()
assert.deepEqual(integrity,[{integrity_check:'ok'}].map(x=>Object.assign(Object.create(null),x)))
assert.equal(foreignKeys.length,0)
const result={at:new Date().toISOString(),scope:'SQLite backup API; current authorized Windows Drive QA only',appRoot,snapshot:destination,sha256:crypto.createHash('sha256').update(fs.readFileSync(destination)).digest('hex'),counts,integrity:'ok',foreignKeyViolations:0}
fs.writeFileSync(path.join(root,'windows-before-update-summary.json'),JSON.stringify(result,null,2))
console.log(JSON.stringify(result))
