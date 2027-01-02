import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {DatabaseSync,backup} from 'node:sqlite'
const out='src-tauri/target/qa019-stage-a-r8',destination=out+'/windows-after-native.sqlite'
assert.equal(process.env.USERNAME?.toLowerCase(),'jipau')
assert.ok(!fs.existsSync(destination),'Jangan menimpa snapshot final')
const source=new DatabaseSync('C:/Users/Jipau/AppData/Roaming/id.notacopy.driveqa/notacopy.db',{readOnly:true});await backup(source,path.resolve(destination));source.close()
const old=new DatabaseSync(out+'/windows-before-update.sqlite',{readOnly:true}),db=new DatabaseSync(destination,{readOnly:true})
const integrity=db.prepare('PRAGMA integrity_check').get().integrity_check,fk=db.prepare('PRAGMA foreign_key_check').all()
assert.equal(integrity,'ok');assert.equal(fk.length,0)
const schema=d=>d.prepare("SELECT name,type,sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name").all()
assert.deepEqual(schema(db),schema(old),'Schema database berubah')
const tables=['transactions','transaction_items','payments','transaction_history','issued_invoice_numbers','customers'],preserved=[]
for(const table of tables){
 const before=old.prepare('SELECT * FROM '+table).all(),after=db.prepare('SELECT * FROM '+table).all(),rows=new Set(after.map(x=>JSON.stringify(x)))
 assert.ok(before.every(x=>rows.has(JSON.stringify(x))),'Record awal berubah/hilang: '+table)
 preserved.push({table,originalRows:before.length,currentRows:after.length,originalRowsUnchanged:true})
}
const result={at:new Date().toISOString(),status:'PASS_NATIVE_WINDOWS',scope:'Independent read-only SQLite inspection after native workflows and restore; original row equality',snapshotSha256:crypto.createHash('sha256').update(fs.readFileSync(destination)).digest('hex'),integrity,foreignKeyViolations:0,schemaUnchanged:true,preserved}
old.close();db.close();fs.writeFileSync(out+'/windows-final-db-audit.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result))
