import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const root='src-tauri/target/qa019-stage-a-r8',hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'),mode=process.argv[2]??'checks'
fs.mkdirSync(root,{recursive:true})
const cmd=(line,timeout=240000)=>spawnSync('cmd.exe',['/d','/s','/c',line],{encoding:'utf8',windowsHide:true,timeout,maxBuffer:20000000})
const gitList=()=>spawnSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{encoding:'utf8'}).stdout.split('\0').filter(Boolean)
const isInput=file=>/^(src\/|public\/|src-tauri\/)/.test(file)||/^(package\.json|pnpm-lock\.yaml|index\.html|vite\.config\.ts|tsconfig.*\.json)$/.test(file)
const inputs=()=>gitList().filter(isInput).filter(file=>fs.existsSync(file)&&fs.statSync(file).isFile()).sort().map(file=>({file,sha256:hash(file)}))
if(mode==='checks'){
 assert.equal(JSON.parse(fs.readFileSync('src-tauri/tauri.android-driveqa.conf.json','utf8')).bundle.android.versionCode,1015)
 const before=inputs(),results=[]
 for(const name of ['typecheck','lint','test','build']){const r=cmd(`pnpm.cmd run ${name}`);fs.writeFileSync(`${root}/${name}.log`,(r.stdout??'')+(r.stderr??'')+(r.error?'\n'+String(r.error):''));const item={name,exitCode:r.status,status:r.status===0?'PASS_AUTO':'FAIL',at:new Date().toISOString()};results.push(item);console.log(JSON.stringify(item));if(r.status!==0){fs.writeFileSync(`${root}/checks.json`,JSON.stringify(results,null,2));process.exit(1)}}
 const after=inputs();assert.deepEqual(after,before,'Source changed during checks; rerun against final source')
 fs.writeFileSync(`${root}/checks.json`,JSON.stringify(results,null,2));fs.writeFileSync(`${root}/source-input-sha256.json`,JSON.stringify(after,null,2))
 for(const entry of after){const dest=`${root}/source/${entry.file}`;fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(entry.file,dest)}
 fs.cpSync('dist',`${root}/frontend`,{recursive:true});fs.writeFileSync(`${root}/assets.conf.json`,JSON.stringify({build:{beforeBuildCommand:'',frontendDist:'target/qa019-stage-a-r8/frontend'}},null,2)+'\n')
 const frontend=[];function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const full=dir+'/'+e.name;if(e.isDirectory())walk(full);else frontend.push({file:full,sha256:hash(full)})}}walk(`${root}/frontend`);fs.writeFileSync(`${root}/frontend-sha256.json`,JSON.stringify(frontend,null,2));console.log(JSON.stringify({snapshot:root,sourceFiles:after.length,frontendFiles:frontend.length}))
}else if(mode==='windows'){
 const saved=JSON.parse(fs.readFileSync(`${root}/source-input-sha256.json`,'utf8'));for(const e of saved.filter(e=>e.file.startsWith('src-tauri/')))assert.equal(hash(e.file),e.sha256,'Native source changed before build: '+e.file)
 const r=cmd('pnpm.cmd exec tauri build --config src-tauri/tauri.driveqa.conf.json --config src-tauri/target/qa019-stage-a-r8/assets.conf.json --features drive-windows-qa --bundles nsis',1200000);fs.writeFileSync(`${root}/windows-build.log`,(r.stdout??'')+(r.stderr??'')+(r.error?'\n'+String(r.error):''));fs.writeFileSync(`${root}/windows-build-result.json`,JSON.stringify({at:new Date().toISOString(),exitCode:r.status},null,2));console.log(JSON.stringify({platform:'Windows',exitCode:r.status}));if(r.status!==0)process.exitCode=1
}else if(mode==='verify-inputs'){
 const saved=JSON.parse(fs.readFileSync(`${root}/source-input-sha256.json`,'utf8')),now=inputs(),changed=saved.filter(e=>!fs.existsSync(e.file)||hash(e.file)!==e.sha256),added=now.filter(e=>!saved.some(s=>s.file===e.file));fs.writeFileSync(`${root}/input-drift.json`,JSON.stringify({at:new Date().toISOString(),changed,added},null,2));console.log(JSON.stringify({changed:changed.map(e=>e.file),added:added.map(e=>e.file)}));if(changed.length||added.length)process.exitCode=1
}else throw new Error('Unknown release mode')
