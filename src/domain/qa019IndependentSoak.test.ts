import {it,expect} from 'vitest'
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import type {Transaction} from './models'
import {appendPayment,assertTransactionUpdate} from './transactionPolicy'
import {changeOrderStatus} from './orderWorkflow'
import {debt,paid,total} from './calculations'
it('diagnosis terisolasi:50nota30pembayaran20status20reopen10snapshot5restore tanpa mengklaim UI native',()=>{
 const root=fs.mkdtempSync(path.resolve('src-tauri/target/qa019-independent/soak-')),dbPath=path.join(root,'qa.db'),date='2026-12-31T01:00:00Z'
 let db=new DatabaseSync(dbPath);db.exec('PRAGMA foreign_keys=ON;PRAGMA journal_mode=WAL;')
 db.exec(fs.readFileSync('src-tauri/migrations/001_initial.sql','utf8'))
 const rows:Transaction[]=Array.from({length:50},(_,i)=>({id:'QA-SOAK-'+String(i+1).padStart(4,'0'),customer:'Pelanggan QA '+i,date,discount:0,status:i%2?'Dalam proses':'Menunggu',items:[{name:'Fotocopy A4',price:1000,quantity:100}],payments:[]}))
 const insert=db.prepare('INSERT INTO transactions(id,invoice_number,customer_name_snapshot,order_status,subtotal,total,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)')
 const history=db.prepare('INSERT INTO transaction_history(id,transaction_id,occurred_at,event_type,after_json) VALUES(?,?,?,?,?)')
 for(const t of rows){assertTransactionUpdate(undefined,t);insert.run(t.id,t.id,t.customer!,t.status,total(t),total(t),date,date);history.run('created-'+t.id,t.id,date,'dibuat',JSON.stringify(t))}
 const add=db.prepare('INSERT INTO payments(id,transaction_id,amount,method,paid_at) VALUES(?,?,?,?,?)')
 for(let i=0;i<30;i++){const t=rows[i]!,request={transactionId:t.id,payment:{id:'pay-'+i,amount:i<15?25000:100000,method:'Tunai' as const,date}},next=appendPayment(t,request);expect(appendPayment(next,request)).toEqual(next);add.run(request.payment.id,t.id,request.payment.amount,'Tunai',date);history.run('paid-'+i,t.id,date,'pembayaran',JSON.stringify(next));rows[i]=next}
 for(let i=0;i<20;i++){const t=rows[i]!,next=changeOrderStatus(t,i<10?'Selesai':'Sudah diambil',date,'status-'+i);expect(next.payments).toEqual(t.payments);db.prepare('UPDATE transactions SET order_status=? WHERE id=?').run(next.status,next.id);history.run('status-'+i,t.id,date,'status-pesanan',JSON.stringify(next));rows[i]=next}
 expect(rows.reduce((n,t)=>n+paid(t),0)).toBe(1875000);expect(rows.reduce((n,t)=>n+debt(t),0)).toBe(3125000)
 for(let i=0;i<20;i++){db.close();db=new DatabaseSync(dbPath);expect(db.prepare('SELECT COUNT(*) AS n FROM transactions').get()!.n).toBe(50);expect(db.prepare('SELECT COUNT(*) AS n FROM payments').get()!.n).toBe(30);expect(db.prepare('PRAGMA integrity_check').get()!.integrity_check).toBe('ok')}
 const backups=[];for(let i=0;i<10;i++){const file=path.join(root,`snapshot-${i}.sqlite`);db.exec(`VACUUM INTO '${file.replaceAll("'","''")}'`);const snapshot=new DatabaseSync(file,{readOnly:true});expect(snapshot.prepare('PRAGMA integrity_check').get()!.integrity_check).toBe('ok');expect(snapshot.prepare('SELECT SUM(amount) AS amount FROM payments').get()!.amount).toBe(1875000);snapshot.close();backups.push({file,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')})}
 for(let i=0;i<5;i++){const restored=path.join(root,`restore-${i}.sqlite`);fs.copyFileSync(backups[i]!.file,restored);const r=new DatabaseSync(restored);expect(r.prepare('SELECT COUNT(*) AS n FROM payments').get()!.n).toBe(30);expect(r.prepare('PRAGMA foreign_key_check').all()).toEqual([]);r.close()}
 db.close();fs.writeFileSync(path.join(root,'result.json'),JSON.stringify({at:new Date().toISOString(),status:'PASS_AUTO',scope:'domain+SQLite isolated diagnostic; NOT installed native app, NOT native BackupEngine or restore merge',transactions:50,payments:30,statusChanges:20,dbReopenCycles:20,vacuumSnapshots:10,restoredCopies:5,paid:1875000,debt:3125000,backups},null,2));expect(new Set(rows.map(t=>t.id)).size).toBe(50)
},60000)
