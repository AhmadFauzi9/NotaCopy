// Run only after the owner confirms concurrent Antigravity edits are finished.
import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
const base=process.argv[2]??'src-tauri/target/qa018-final'
assert.match(base,/^src-tauri\/target\/qa018-[a-zA-Z0-9-]+$/)
assert.ok(!fs.existsSync(base),'Choose a new snapshot folder; existing snapshots are immutable.')
const files=[]
function scan(root){for(const e of fs.readdirSync(root,{withFileTypes:true})){const file=root+'/'+e.name;if(e.isDirectory())scan(file);else if(!file.includes('/src/main/jniLibs/')&&!file.endsWith('/src/main/assets/tauri.conf.json'))files.push(file)}}
for(const root of ['src','src-tauri/src','src-tauri/migrations','src-tauri/gen/android/app/src','src-tauri/gen/android/buildSrc/src'])scan(root)
for(const file of ['package.json','pnpm-lock.yaml','vite.config.ts','index.html','tsconfig.json','tsconfig.app.json','tsconfig.node.json','tsconfig.test.json','src-tauri/Cargo.toml','src-tauri/Cargo.lock','src-tauri/build.rs','src-tauri/tauri.conf.json','src-tauri/tauri.driveqa.conf.json','src-tauri/tauri.android-driveqa.conf.json','src-tauri/gen/android/app/build.gradle.kts','src-tauri/gen/android/app/proguard-rules.pro','src-tauri/gen/android/build.gradle.kts','src-tauri/gen/android/gradle.properties','src-tauri/gen/android/settings.gradle'])if(fs.existsSync(file))files.push(file)
fs.mkdirSync(base,{recursive:true});fs.cpSync('dist',base+'/frontend',{recursive:true})
fs.writeFileSync(base+'/source-input-sha256.json',JSON.stringify([...new Set(files)].sort().map(file=>({file,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')})),null,2))
fs.writeFileSync(base+'/assets.conf.json',JSON.stringify({build:{beforeBuildCommand:'',frontendDist:base.replace(/^src-tauri\//,'')+'/frontend'}},null,2))
console.log('Frozen immutable source + frontend: '+base)
