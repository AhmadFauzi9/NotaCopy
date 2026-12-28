import {describe,it,expect} from 'vitest'
import {duplicateAsDraft,changeItemPages,paymentsAfterEdit} from './transactionEditing'
import {fresh,itemCalculation} from './invoiceCalculation'
import {paid,debt} from './calculations'
import type {Transaction} from './models'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
const note:Transaction={id:'original',customer:'QA',date:'2026-12-28',items:[{id:'item-original',name:'Fotokopi A4',itemName:'LJK v2',quantity:4,price:250}],discount:0,status:'Sudah diambil',payments:[{id:'old',amount:1000,date:'2026-12-28',method:'Tunai'}]}
describe('Regresi edit dan duplikat nota Android',()=>{
 it('nota sumber dan dua salinan dapat ditulis ke schema SQLite asli tanpa bentrok ID item',()=>{
  const db=new DatabaseSync(':memory:')
  try{
   db.exec(readFileSync(new URL('../../src-tauri/migrations/001_initial.sql',import.meta.url),'utf8'))
   const insertNote=db.prepare('INSERT INTO transactions(id,invoice_number,order_status,subtotal,total,created_at,updated_at) VALUES (?,?,?,?,?,?,?)')
   const insertItem=db.prepare('INSERT INTO transaction_items(id,transaction_id,service_code_snapshot,service_name_snapshot,category_snapshot,unit_snapshot,quantity,automatic_one_side_price_snapshot,actual_one_side_price_snapshot,pricing_rule_snapshot_json,subtotal,total,position) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)')
   for(const [index,t] of [note,duplicateAsDraft(note),duplicateAsDraft(note)].entries()){
    insertNote.run(t.id,`QA-${index}`,'Selesai',1000,1000,'now','now')
    const item=t.items[0]!
    insertItem.run(item.id!,t.id,'FC-A4',item.name,'Fotokopi','lembar',item.quantity,item.price,item.price,'{}',1000,1000,0)
   }
   expect(db.prepare('SELECT count(*) AS n FROM transaction_items').get()?.n).toBe(3)
   expect(db.prepare('SELECT transaction_id FROM transaction_items WHERE id=?').get('item-original')?.transaction_id).toBe(note.id)
  }finally{db.close()}
 })
 it('dua duplikat memiliki ID baru dan tidak membawa pembayaran atau status pengambilan',()=>{
  const before=structuredClone(note),a=duplicateAsDraft(note),b=duplicateAsDraft(note)
  expect(new Set([note.items[0]!.id,a.items[0]!.id,b.items[0]!.id]).size).toBe(3)
  expect(new Set([note.id,a.id,b.id]).size).toBe(3)
  expect(a).toMatchObject({draft:true,payments:[],status:'Selesai',items:[{itemName:'LJK v2',quantity:4,price:250}]})
  expect(note).toEqual(before)
 })
 it('konteks editor duplikat mengacu ID baris baru dan tidak memakai usulan chat lama',()=>{
  const source={...note,draft:true,editorContext:{version:1 as const,items:[{...fresh(),id:'item-original'}],smartInput:{old:true}}}
  const copy=duplicateAsDraft(source)
  expect(copy.editorContext?.items[0]!.id).toBe(copy.items[0]!.id)
  expect(copy.editorContext?.smartInput).toBeUndefined()
 })
 it.each(['','0'])('432 rangkap bertahan saat halaman 1 → %s → 2',empty=>{
  let item={...fresh(),mode:'pages' as const,pages:'1',copies:'432'}
  item={...item,...changeItemPages(item,empty)} as typeof item
  item={...item,...changeItemPages(item,'2')} as typeof item
  expect(item).toMatchObject({copies:'432',pages:'2',mode:'pages'})
 })
 it('jumlah lembar 432 tidak diganti copies lama bernilai 1',()=>{
  const item={...fresh(),quantity:'432'};expect(changeItemPages(item,'2')).toMatchObject({copies:'432',pages:'2'})
 })
 it('perpindahan halaman mempertahankan jumlah dua sisi',()=>{
  const item={...fresh(),sidedness:'duplex' as const,quantity:'0',doubleQuantity:'432'}
  expect(changeItemPages(item,'2')).toMatchObject({copies:'432'})
 })
 it('pelunasan setelah total bertambah mempertahankan riwayat lama dan hanya menambah selisih',()=>{
  const updated={...note,items:[{...note.items[0]!,quantity:6}],payments:paymentsAfterEdit(note,1500,1500,'Transfer','new','now')}
  expect(updated.payments).toEqual([...note.payments,{id:'new',amount:500,date:'now',method:'Transfer'}]);expect(debt(updated)).toBe(0)
  expect(note.payments).toHaveLength(1)
 })
 it('bayar nanti dan bayar sebagian tetap mempertahankan pembayaran terdahulu',()=>{
  expect(paymentsAfterEdit(note,1000,1500,'Tunai','new','now')).toEqual(note.payments)
  expect(paid({...note,payments:paymentsAfterEdit(note,1200,1500,'Tunai','new','now')})).toBe(1200)
 })
 it('input awal lembar 1 dan halaman 0 menghasilkan satu lembar',()=>{
  const item=fresh('qa','A4')
  const service={id:'qa',name:'Fotokopi A4',code:'QA',kind:'copy' as const,unit:'lembar',category:'Fotokopi',active:true,price:250,duplexPrice:350,volumePricingEnabled:false,tiers:[]}
  expect(item.pages).toBe('0');expect(itemCalculation(item,[service])?.total).toBe(250)
 })
})
