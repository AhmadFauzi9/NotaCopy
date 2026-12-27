import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fork } from 'node:child_process'

// File QA baru saja; tidak membuka database aplikasi atau memenuhi disk OS.
const folder = path.resolve('docs/testing/resilience', crypto.randomUUID())
await fs.mkdir(folder, { recursive: true })
const target = path.join(folder, 'qa.sqlite')
const db = new DatabaseSync(target)
db.exec("PRAGMA journal_mode=WAL; CREATE TABLE marker(value TEXT NOT NULL); INSERT INTO marker VALUES ('committed'); CREATE TABLE payload(value BLOB)")
const pages = db.prepare('PRAGMA page_count').get().page_count
db.exec(`PRAGMA max_page_count=${pages + 1}`)
assert.throws(() => db.exec('BEGIN IMMEDIATE; INSERT INTO payload VALUES (zeroblob(2097152)); COMMIT'), /full/i)
try { db.exec('ROLLBACK') } catch { /* SQLITE_FULL dapat membatalkan transaction sendiri. */ }
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM payload').get().n, 0)
assert.equal(db.prepare('SELECT value FROM marker').get().value, 'committed')
assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check, 'ok')
db.close()

const childFile = path.join(folder, 'qa-child.cjs')
await fs.writeFile(childFile, `const {DatabaseSync}=require('node:sqlite'); const db=new DatabaseSync(process.argv[2]); db.exec("PRAGMA journal_mode=WAL; BEGIN IMMEDIATE; UPDATE marker SET value='after-crash'"); if(process.argv[3]==='commit')db.exec('COMMIT');process.send('ready');setInterval(()=>{},1000);`)
async function crash(commit) {
  const child = fork(childFile, [target, commit ? 'commit' : 'uncommitted'], { windowsHide: true, stdio: ['ignore','ignore','pipe','ipc'] })
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => { child.kill(); reject(Error('Child QA tidak siap')) }, 15000)
    child.once('error', error => { clearTimeout(timeout); reject(error) })
    child.once('message', () => { clearTimeout(timeout); resolve() })
  })
  await new Promise(resolve => { child.once('exit', resolve); child.kill('SIGKILL') })
  const reopened = new DatabaseSync(target)
  assert.equal(reopened.prepare('SELECT value FROM marker').get().value, commit ? 'after-crash' : 'committed')
  assert.equal(reopened.prepare('PRAGMA integrity_check').get().integrity_check, 'ok')
  reopened.close()
}
await crash(false)
await crash(true)
const bad = path.join(folder, 'corrupted.sqlite')
await fs.copyFile(target, bad)
const handle = await fs.open(bad, 'r+')
await handle.write(Buffer.from('NOT-A-SQLITE-DATABASE'), 0, 21, 0)
await handle.close()
assert.throws(() => { const database = new DatabaseSync(bad); try { database.prepare('PRAGMA integrity_check').get() } finally { database.close() } }, /database|file|malformed/i)
const result = { sqliteFullSimulation: true, processKilledBeforeCommit: true, processKilledAfterCommit: true, corruptionDetected: true, scope: 'File QA baru; bukan pemadaman OS, disk pengguna penuh, atau uji jangka panjang', folder }
await fs.writeFile('docs/testing/resilience/latest-result.json', JSON.stringify(result, null, 2))
console.log('PASS SQLite QA: SQLITE_FULL, crash proses sebelum/sesudah commit, integritas dan deteksi korupsi. Tidak menguji power-loss perangkat nyata.')
