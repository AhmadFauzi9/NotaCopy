import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const issues=[]
for(const width of [399,1440]){
 const before=JSON.parse(await readFile('artifacts/dark-theme/before/light-'+width+'.json','utf8')),after=JSON.parse(await readFile('artifacts/dark-theme/after/light-'+width+'.json','utf8'))
 for(const [route,old]of Object.entries(before)){
  const current=new Map(after[route].map(item=>[item.key,item]))
  for(const a of old){const b=current.get(a.key);if(!b){issues.push({width,route,key:a.key,missing:true});continue}for(const property of ['rect','font','color','bg','border','borderWidth','radius'])if(JSON.stringify(a[property])!==JSON.stringify(b[property]))issues.push({width,route,key:a.key,property,before:a[property],after:b[property]})}
 }
}
await writeFile('artifacts/dark-theme/light-differences.json',JSON.stringify(issues,null,2));console.log('Light differences',issues.length,issues.slice(0,12));assert.equal(issues.length,0,'Mode terang harus identik pada struktur, ukuran dan warna yang diperiksa')
