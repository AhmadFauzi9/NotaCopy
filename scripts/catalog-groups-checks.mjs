import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
const dir='src-tauri/target/catalog-groups-2027-01-01',results=[]
fs.mkdirSync(dir,{recursive:true})
for(const [name,command] of [['typecheck','pnpm.cmd run typecheck'],['lint','pnpm.cmd run lint'],['vitest','pnpm.cmd test'],['frontend-build','pnpm.cmd run build']]){
 const result=spawnSync('cmd.exe',['/d','/s','/c',command],{encoding:'utf8',windowsHide:true})
 fs.writeFileSync(`${dir}/${name}.log`,(result.stdout||'')+(result.stderr||''))
 results.push({name,command,exitCode:result.status,status:result.status===0?'PASS_AUTO':'FAIL'})
 console.log(name,result.status)
 if(result.status!==0){console.error(result.stdout,result.stderr);break}
}
fs.writeFileSync(`${dir}/checks.json`,JSON.stringify(results,null,2))
if(results.length!==4||results.some(r=>r.exitCode!==0))process.exitCode=1
