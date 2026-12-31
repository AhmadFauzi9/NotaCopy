import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const base='src-tauri/target/qa019-final-r3',logs='src-tauri/target/qa019',out='src-tauri/target/qa-delivery/qa-0.1.9-2026-12-31'
const read=p=>{const b=fs.readFileSync(p);return b.toString(b[0]===255&&b[1]===254?'utf16le':'utf8').replace(/^\uFEFF/,'')}
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase()
const inputs=JSON.parse(read(base+'/source-input-sha256.json'));for(const e of inputs)assert.equal(hash(e.file).toLowerCase(),e.sha256,'Source changed: '+e.file)
const a=JSON.parse(read(logs+'/android-verification.json')),w=JSON.parse(read(logs+'/windows-verification.json'))
assert.equal(a.version,'0.1.9');assert.equal(a.versionCode,1011);assert.equal(a.signature,'PASS');assert.equal(a.package,'id.notacopy.app.goal04qa');assert.equal(w.ProductVersion,'0.1.9');assert.equal(a.frontendAsset,w.frontendAsset);assert.equal(a.frontendCssAsset,w.frontendCssAsset)
assert.match(read(logs+'/vitest.log'),/500 passed/);assert.match(read(logs+'/rust.log'),/74 passed; 0 failed; 1 ignored/);assert.match(read(logs+'/kotlin-tests.log'),/BUILD SUCCESSFUL/);assert.match(read(logs+'/dex-verification.log'),/PASS release DEX/)
const kotlin=JSON.parse(read(logs+'/kotlin-results.json'));assert.equal(Number(kotlin.tests),3);assert.equal(Number(kotlin.failures),0);assert.equal(Number(kotlin.errors),0)
fs.mkdirSync(out+'/diagnostics',{recursive:true})
const artifacts={windows:{source:'src-tauri/target/release/bundle/nsis/NotaCopy Drive QA_0.1.9_x64-setup.exe',file:'NotaCopy-Drive-QA-0.1.9-Windows-x64-setup.exe',identifier:'id.notacopy.driveqa',version:'0.1.9',architecture:'x64',authenticode:w.authenticode},android:{source:a.file,file:'NotaCopy-Drive-QA-0.1.9-Android-arm64-code1011.apk',identifier:a.package,version:'0.1.9',versionCode:1011,architecture:'ARM64',certificateSha1:a.sha1}}
for(const v of Object.values(artifacts)){fs.copyFileSync(v.source,out+'/'+v.file);delete v.source;v.bytes=fs.statSync(out+'/'+v.file).size;v.sha256=hash(out+'/'+v.file)}
const manifest={createdAt:new Date().toISOString(),qaVersion:'0.1.9',androidVersionCode:1011,sourceBaseCommit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),sourceInputs:'source-input-sha256.json',sourceFilesVerified:inputs.length,sourceTreeFrozen:true,sourceCommitNote:'Commit delivery mencatat source ini; sourceBaseCommit adalah parent sebelum delivery.',frontendAsset:a.frontendAsset,frontendCssAsset:a.frontendCssAsset,artifacts,automated:{typecheck:'PASS',lint:'PASS',vitest:'500 PASS/66files',rust:'74 PASS/1ignored',frontendBuild:'PASS',kotlinWorkManager:'PASS JVM; see diagnostics',releaseDexConstructor:'PASS',apkSignature:'PASS existing QA cert',apkAlignment:'PASS ZIP+ELF16KB',packagedScheduler:'PASS symbols/JNI/worker; runtime NOT VERIFIED',historicalStyle:'SKIPPED stale radius8px versus latest9px'},nativeDevice:{windows:'NOT VERIFIED for package019',android:'NOT VERIFIED for code1011',installedDuringThisDelivery:false},limits:['Windows unsigned as previous QA baseline','No device startup/upgrade/persistence claims based on packaging','Google runtime background not verified','Independent work cancellation deferred']}
manifest.sourceSnapshot=base
manifest.automated.kotlinWorkManager='3 PASS JVM; runtime Google NOT VERIFIED'
manifest.automated.reportPeriod='8 PASS browser size/theme; 36px buttons and labels contained'
fs.writeFileSync('docs/QA_0_1_9_MANIFEST.json',JSON.stringify(manifest,null,2))
fs.writeFileSync('docs/SHA256SUMS_QA_0_1_9.txt',Object.values(artifacts).map(v=>`${v.sha256}  ${v.file}`).join('\n')+'\n')
fs.writeFileSync(out+'/source-input-sha256.json',JSON.stringify(inputs,null,2))
for(const f of fs.readdirSync(logs)){if(/\.(log|json)$/.test(f))fs.copyFileSync(logs+'/'+f,out+'/diagnostics/'+f)}
fs.mkdirSync(out+'/screenshots',{recursive:true})
for(const [dir,names]of [
 ['artifacts/report-period-fit',['dark-320.png','light-399.png','results.json']],
 ['artifacts/initial-catalog',['gate-dark-399.png','blank-dark-399.png','gate-light-399.png','blank-light-399.png','browser-results.json','full-results.json']],
 ['artifacts/piutang-customer-only/after',['dark-399.png','light-399.png','budi-bills-dark-399.png','payment-dark-399.png']],
])for(const name of names){const file=dir+'/'+name;if(fs.existsSync(file))fs.copyFileSync(file,out+'/screenshots/'+dir.replaceAll('/','_')+'_'+name)}
const rows=[['A01','Semua','Typecheck/lint/Vitest/frontend build','PASS_AUTO','BELUM ADA HASIL TERCATAT','500 tes; tidak perlu ulang logika manual'],['A02','Host Windows','Rust transaksi/backup/scheduler','PASS_AUTO','BELUM ADA HASIL TERCATAT','74PASS/1ignored; bukan perangkatAndroid'],['A03','Host JVM','WorkManager Kotlin','PASS_AUTO','BELUM ADA HASIL TERCATAT','Bukan Google runtime'],['A04','APK','Signature/alignment/constructor/assets','PASS_AUTO','BELUM ADA HASIL TERCATAT','Bukan startup HP'],['A05','Browser','Layanan awal/Piutang/pembayaran/koreksi','PASS_AUTO','BELUM ADA HASIL TERCATAT','Konteks terisolasi'],['A06','Browser','Perbandingan visual historis8px','SKIPPED','BELUM ADA HASIL TERCATAT','Source terbaru9px dipertahankan'],['A07','Windows','CredentialManager nyata','SKIPPED','BELUM ADA HASIL TERCATAT','Tes ignored; perlu QA khusus']]
for(const platform of ['Windows','Android'])for(const [id,name]of [['N01','Update dan data tetap'],['N02','Fresh install layanan kosong dan persistensi'],['N03','Pembayaran tersimpan setelah restart'],['N04','Status pengerjaan dan sematan setelah restart'],['N05','Sentuhan/keyboard/dialog/tampilan'],['N06','Piutang identitas/riwayat perangkat'],['N07','PDF/printer/dialogfileOS'],['N08','Backup/restore QA']])rows.push([id,platform,name,'NOT VERIFIED','BELUM ADA HASIL TERCATAT','Ikuti panduan; SKIPPED jika lingkungan tidak aman'])
for(const [id,platform,name]of [['S01','Windows+Android','Opt-in dan registrasi'],['S02','Windows','UI tertutup loginWindows tetap'],['S03','Android','Tutup normal WorkManager'],['S04','Windows+Android','Restart/missed/timezoneQA'],['S05','Windows+Android','Offline/retry'],['S06','Windows+Android','Ubah/matikanjadwal'],['S07','Windows+Android','Akun/izin'],['S08','Pengembang','Fault injection Google nyata']])rows.push([id,platform,name,id==='S08'?'SKIPPED':'NOT VERIFIED','BELUM ADA HASIL TERCATAT',id==='S08'?'Bukan tugas pengguna; host logicPASS':'Runtimeperangkat belum terbukti'])
const csv=[['ID','Platform','Skenario','Status_pengembang','Hasil_pengguna','Catatan','Tanggal','Bukti'],...rows.map(r=>[...r,'',''])].map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n'
fs.writeFileSync('docs/HASIL_UJI_QA_0_1_9.csv','\uFEFF'+csv)
const docs=['RILIS_QA_0_1_9.md','LAPORAN_BUILD_DAN_UJI_QA_0_1_9.md','PANDUAN_UJI_PERANGKAT_QA_0_1_9.md','LAYANAN_DEFAULT_INSTALASI_AWAL.md','PIUTANG_PELANGGAN_QA_0_1_9.md','PENYEDERHANAAN_PESANAN_QA_0_1_9.md','HASIL_UJI_QA_0_1_9.csv','QA_0_1_9_MANIFEST.json','SHA256SUMS_QA_0_1_9.txt']
for(const f of docs)fs.copyFileSync('docs/'+f,out+'/'+f)
console.log(JSON.stringify({out,artifacts,sourceFiles:inputs.length},null,2))
