import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
const out=process.argv[2]??'src-tauri/target/qa019-independent',results=[]
if(!/^src-tauri\/target\/qa019-independent(?:\/[a-z0-9-]+)?$/.test(out))throw new Error('Invalid QA diagnostics directory')
fs.mkdirSync(out,{recursive:true})
for(const name of ['typecheck','lint','test','build']){
 const r=spawnSync('cmd.exe',['/d','/s','/c',`pnpm.cmd run ${name}`],{encoding:'utf8',windowsHide:true,timeout:240000,maxBuffer:12000000})
 const log=`${out}/${name}-final-verified.log`;fs.writeFileSync(log,(r.stdout??'')+(r.stderr??'')+(r.error?'\n'+String(r.error):''))
 results.push({name,exitCode:r.status,status:r.status===0?'PASS_AUTO':'FAIL',log,at:new Date().toISOString()});console.log(JSON.stringify(results.at(-1)))
}
fs.writeFileSync(`${out}/final-source-checks.json`,JSON.stringify(results,null,2));if(results.some(r=>r.status==='FAIL'))process.exitCode=1
