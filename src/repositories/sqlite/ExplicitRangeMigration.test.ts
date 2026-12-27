import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {describe,it,expect} from 'vitest'
const migration=(name:string)=>readFileSync(`src-tauri/migrations/${name}.sql`,'utf8')
function oldDatabase(){
 const db=new DatabaseSync(':memory:')
 for(const name of ['001_initial','002_business_profile_logo','003_receipt_custom_dimensions','004_transaction_trash'])db.exec(migration(name))
 db.exec(`INSERT INTO services(id,code,name,category,unit,kind,created_at,updated_at) VALUES('copy','FC','Fotokopi','Fotokopi','lembar','copy','old','old');
 INSERT INTO service_prices(id,service_id,one_side_price,two_side_price,updated_at) VALUES('price','copy',330,380,'old');
 INSERT INTO price_tiers(id,service_price_id,minimum_quantity,one_side_price,two_side_price) VALUES('old-1','price',1,330,380),('old-100','price',100,300,350);
 INSERT INTO app_settings(key,value_json,updated_at) VALUES('transaction:old','{"snapshot":"unchanged","total":35000}','old');`)
 return db
}
describe('Migration rentang grosir 005',()=>{
 it('mempertahankan tarif legacy dan snapshot tanpa konversi diam-diam',()=>{
  const db=oldDatabase()
  try{
   const before=db.prepare('SELECT * FROM app_settings').all()
   db.exec(migration('005_explicit_price_ranges'))
   expect(db.prepare('SELECT minimum_quantity,maximum_quantity,explicit_range,one_side_price FROM price_tiers ORDER BY minimum_quantity').all()).toEqual([{minimum_quantity:1,maximum_quantity:null,explicit_range:0,one_side_price:330},{minimum_quantity:100,maximum_quantity:null,explicit_range:0,one_side_price:300}])
   expect(db.prepare('SELECT * FROM app_settings').all()).toEqual(before)
   expect(db.prepare('PRAGMA foreign_key_check').all()).toEqual([])
  }finally{db.close()}
 })
 it('mendukung 1-99 saja; menolak overlap dan rollback mempertahankan rentang',()=>{
  const db=oldDatabase()
  try{
   db.exec(migration('005_explicit_price_ranges'))
   db.exec("DELETE FROM price_tiers; INSERT INTO price_tiers(id,service_price_id,minimum_quantity,maximum_quantity,explicit_range,one_side_price) VALUES('one','price',1,99,1,330)")
   db.exec('BEGIN')
   expect(()=>db.exec("INSERT INTO price_tiers(id,service_price_id,minimum_quantity,maximum_quantity,explicit_range,one_side_price) VALUES('bad','price',50,100,1,300)")).toThrow()
   db.exec('ROLLBACK')
   expect(db.prepare('SELECT maximum_quantity FROM price_tiers').get()?.maximum_quantity).toBe(99)
   db.exec("INSERT INTO price_tiers(id,service_price_id,minimum_quantity,maximum_quantity,explicit_range,one_side_price) VALUES('last','price',100,NULL,1,300)")
   expect(()=>db.exec("UPDATE price_tiers SET maximum_quantity=100 WHERE id='one'")).toThrow()
   expect(()=>db.exec("UPDATE price_tiers SET maximum_quantity=0 WHERE id='one'")).toThrow()
  }finally{db.close()}
 })
})
