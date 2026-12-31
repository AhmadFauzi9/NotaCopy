import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
const base=process.argv[2]??'src-tauri/target/qa019-final-r3'
assert.match(base,/^src-tauri\/target\/qa019-[a-zA-Z0-9-]+$/)
assert.ok(!fs.existsSync(base),'Snapshot sudah ada; jangan timpa snapshot final.')
const files=[]
function scan(root){for(const e of fs.readdirSync(root,{withFileTypes:true})){const f=root+'/'+e.name;if(e.isDirectory())scan(f);else if(!f.includes('/src/main/jniLibs/')&&!f.endsWith('/src/main/assets/tauri.conf.json'))files.push(f)}}
for(const r of ['src','src-tauri/src','src-tauri/migrations','src-tauri/gen/android/app/src','src-tauri/gen/android/buildSrc/src'])scan(r)
for(const f of ['package.json','pnpm-lock.yaml','vite.config.ts','index.html','tsconfig.json','tsconfig.app.json','tsconfig.node.json','tsconfig.test.json','src-tauri/Cargo.toml','src-tauri/Cargo.lock','src-tauri/build.rs','src-tauri/tauri.conf.json','src-tauri/tauri.driveqa.conf.json','src-tauri/tauri.android-driveqa.conf.json','src-tauri/gen/android/app/build.gradle.kts','src-tauri/gen/android/app/proguard-rules.pro','src-tauri/gen/android/build.gradle.kts','src-tauri/gen/android/gradle.properties','src-tauri/gen/android/settings.gradle'])if(fs.existsSync(f))files.push(f)
fs.mkdirSync(base,{recursive:true});fs.cpSync('dist',base+'/frontend',{recursive:true})
fs.writeFileSync(base+'/source-input-sha256.json',JSON.stringify([...new Set(files)].sort().map(file=>({file,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')})),null,2))
fs.writeFileSync(base+'/assets.conf.json',JSON.stringify({build:{beforeBuildCommand:'',frontendDist:base.replace(/^src-tauri\//,'')+'/frontend'}},null,2))
console.log('Frozen source and frontend '+base)
