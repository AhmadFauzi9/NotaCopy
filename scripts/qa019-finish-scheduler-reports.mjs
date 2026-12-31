import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
const out='src-tauri/target/qa019-independent/scheduler-second',read=f=>{const bytes=fs.readFileSync(`${out}/${f}`);return JSON.parse(bytes.toString(bytes[0]===255&&bytes[1]===254?'utf16le':'utf8').replace(/^\uFEFF/,''))},win=read('windows-r6-runtime-verified.json'),android=read('android-final-result.json'),cleanup=read('windows-r6-cleanup-os.json'),manifestPath='src-tauri/target/qa-delivery/qa-0.1.9-windows-scheduler-status-fix-r6-2026-12-31/QA_0_1_9_R6_MANIFEST.json'
assert.equal(win.status,'PASS_SCHEDULER_RUNTIME');assert.equal(cleanup.taskRemaining,0);assert.equal(android.originalConfigRestored,true)
const manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));manifest.r6NaturalScheduler='PASS_SCHEDULER_RUNTIME';manifest.runtimeEvidence=out+'/windows-r6-runtime-verified.json';manifest.originalScheduleRestored=true;manifest.taskRemovedAfterTest=true;manifest.androidResult=android.status;fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n')
const csv='docs/HASIL_UJI_QA_0_1_9.csv',parent='src-tauri/target/qa019-independent',previous=JSON.parse(fs.readFileSync(`${parent}/independent-latest-scenarios.json`,'utf8')),hash='9A6FC1F812EB64A6C07139D1E2F99F5BBA5115360A9727D266763063C011A913',ahash='DA6032597C7D3318CB65027CF91E7654D63361161BF6C822332DE58EA14797CE'
const cases=[
 ['AUTO-RUST','Host Windows','PASS_AUTO','Rust regresi scheduler Windows','81 PASS/1ignored;3tes baru tentang default Enabled pada XML','rust-regression.log'],
 ['AUTO-VITEST','Host Windows','PASS_AUTO','Vitest regresi akhir','501 PASS/67file','test-final-verified.log'],
 ['AUTO-TYPECHECK','Host Windows','PASS_AUTO','Typecheck akhir','exit0','typecheck-final-verified.log'],
 ['AUTO-LINT','Host Windows','PASS_AUTO','Lint akhir','exit0','lint-final-verified.log'],
 ['AUTO-FRONTEND','Host Windows','PASS_AUTO','Frontend build teknis akhir','exit0;paketnative tetap frontendr3beku','build-final-verified.log'],
 ['S02-WINDOWS-RUNTIME','Windows QA akun sekarang','PASS_SCHEDULER_RUNTIME','Jadwal alami dengan UI tertutup pada r6','Target11:44;receiptverified;exit0;satu file baru;checksum/manifest/SQLitevalid;6nota4payments;siklus berikutnya tidak duplikat','windows-r6-runtime-verified.json'],
 ['S02-WINDOWS-RUNTIME-R4','Windows QA akun sekarang','PASS_SCHEDULER_RUNTIME','Jadwal alami tertutup paket r4','Target11:29;5nota4payments;1file baru valid;tidak duplikat pada siklus berikutnya','windows-runtime-verified.json'],
 ['N01-WINDOWS-R6','Windows QA akun sekarang','PASS_NATIVE_WINDOWS','Update r4 ke r6 tanpa uninstall','Original5nota/settings/catalog/customers sama;setelah verifikasi ditambah tepat1notaQA untuk skenario r6','windows-r6-setup.json'],
 ['S01-WINDOWS-STATUS-R6','Windows QA akun sekarang','PASS_NATIVE_WINDOWS','Status registrasi aktual pada UI','Terdaftar pada sistem terlihat;scrollWidth1280=viewport1280','windows-r6-scheduler-ui.json'],
 ['S06-WINDOWS-RUNTIME','Windows QA akun sekarang','PASS_NATIVE_WINDOWS','Weekly→daily→sama→nonaktif','Status benar;satu task;definition tidak ditulis ulang;task0setelahnonaktif;tanpa klaimracecancel saat upload','windows-r6-setup.json'],
 ['S06-WINDOWS-CLEANUP','Windows QA akun sekarang','PASS_NATIVE_WINDOWS','Pembatalan task setelah tes','Jadwal awal21:00 nonaktif dipulihkan;task0/UI0;original5nota tetap;6nota4paymentsakhir','windows-r6-cleanup-os.json'],
 ['BUG-WINDOWS-STATUS-R4','Windows QA akun sekarang','FAIL','P2 status task pada r4','Windows menghilangkan Enabled=true default;taskaktiftapiUIfalse;diperbaikir6','windows-task-encoding.json'],
 ['PKG-WINDOWS-R6','Host Windows','PASS_AUTO','Integritas executable hasil installer r6','Hanya3byte markerbundelUNK→NSS;seluruhbytelainidentik;binarytidakdimodifikasiverifier','windows-r6-installed-integrity.json'],
 ['S03-ANDROID-RUNTIME','Android fisik QA',android.status,'Percobaan alami kedua code1013',android.summary,'android-final-result.json'],
 ['S06-ANDROID-CLEANUP','Android fisik QA','PASS_PERANGKAT_ANDROID','Mengembalikan jadwal asli setelah observasi','WeeklySabtu07:00 nonaktif;registeredfalse;data dan backup tetap','android-final-result.json'],
 ['S04-WINDOWS-RUNTIME','Windows QA akun sekarang','NOT VERIFIED','Restart OS/missed/timezone','OAuth sudah tersedia;restart OS/timezone belum dijalankan pada sesi komputer bersama ini','windows-r6-runtime-verified.json'],
 ['S05-WINDOWS-RUNTIME','Windows QA akun sekarang','BLOCKED','Offline/recovery pada jadwal alami','Koneksi normal terbukti;tidak memutus jaringan seluruh komputer atau mengubah firewall untuk memaksakan tes','windows-r6-runtime-verified.json'],
 ['S07-WINDOWS-RUNTIME','Windows QA akun sekarang','NOT VERIFIED','Revocation/reauth/accountswitch Windows','Akun QA existing dipakai dengan izin;tidak mencabut izin atau mengganti akun Windows dalam siklus ini','windows-r6-runtime-verified.json'],
 ['S08-WINDOWS-RUNTIME','Windows QA akun sekarang','NOT VERIFIED','Fault injection runtime seluruh matriks','Host locking/journal/concurrency tetap lulus;kill saat/setelahupload dan konflikrestore runtime belum dijalankan','rust-regression.log'],
]
function parse(text){const rows=[];let row=[],v='',q=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(q&&text[i+1]==='"'){v+='"';i++}else q=!q}else if(c===','&&!q){row.push(v);v=''}else if(c==='\n'&&!q){row.push(v.replace(/\r$/,''));rows.push(row);row=[];v=''}else v+=c}if(v||row.length){row.push(v);rows.push(row)}return rows}
const bytes=fs.readFileSync(csv),backup=`${out}/HASIL_UJI-before-Q4.csv`;if(!fs.existsSync(backup))fs.writeFileSync(backup,bytes)
const table=parse(bytes.toString('utf8').replace(/^\uFEFF/,'')),headers=table.shift(),ids=new Set(table.map(r=>r[headers.indexOf('ID')])),records=cases.map(([id,platform,status,scenario,actual,evidence])=>({ID:`Q4-${id}`,Platform:platform,Skenario:scenario,Status_pengembang:status,Hasil_pengguna:'BELUM ADA HASIL TERCATAT',Catatan:actual,Tanggal:fs.statSync(`${out}/${evidence}`).mtime.toISOString(),Bukti:`${out}/${evidence}`,Lingkungan:platform,Paket:platform.includes('Android')?'0.1.9 Android r5':platform.includes('QA')?'0.1.9 Windows r6 (lihat skenario r4 terpisah)':'Source/regresi QA0.1.9',VersionCode:platform.includes('Android')?1013:'',HashPaket:platform.includes('Android')?ahash:id.endsWith('R4')?'C84E6ED2DCC6303EB266037C6BA5B3B37596F964B34DA09A426A371635E5CC46':platform.includes('QA')?hash:'',Langkah:scenario+';lihat harness dan bukti',HasilDiharapkan:'Sesuai skenario tanpa kehilangan data atau memicu scheduler manual',HasilAktual:actual,Batas:'PASS hanya cakupan yang dinyatakan;bukan seluruh S01–S08;riwayat lama dipertahankan'}))
for(const record of records)if(!ids.has(record.ID))table.push(headers.map(h=>record[h]??''));const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';fs.writeFileSync(csv,[headers,...table].map(r=>r.map(quote).join(',')).join('\r\n')+'\r\n')
const latest=new Map(previous.records.map(r=>[r.ID.replace(/^Q\d+-/,''),r]));for(const r of records)latest.set(r.ID.replace(/^Q\d+-/,''),r);const counts={};for(const r of latest.values())counts[r.Status_pengembang]=(counts[r.Status_pengembang]??0)+1
fs.writeFileSync(`${parent}/independent-latest-scenarios.json`,JSON.stringify({generatedAt:new Date().toISOString(),scope:'Latest logical scenario Q2/Q3/Q4; historical CSV rows retained. FAIL includes original reproduced bugs with separate successful retests.',counts,total:latest.size,records:[...latest.values()]},null,2))
const report=`# Pengujian scheduler saat NotaCopy tertutup

Tanggal: 31 Desember 2026. Platform diuji terpisah; tidak menyamakan tes host dengan runtime sistem operasi.

## Hasil utama

| Platform | Hasil | Bukti |
|---|---|---|
| Windows r4 | PASS_SCHEDULER_RUNTIME | Jadwal11.29, GUI tertutup, satu backup Google baru yang valid |
| Windows r6 | PASS_SCHEDULER_RUNTIME | Jadwal11.44, GUI tertutup, satu backup Google baru yang valid; status registrasi sudah benar |
| Android code1013 | ${android.status} | ${android.summary} |

## Windows: langkah dan bukti aktual

1. Pengguna meminta memakai akun Windows sekarang dan mengonfirmasi data NotaCopy Drive QA pada akun tersebut khusus percobaan serta mengizinkan backup. Akun kedua tidak dibuat; data profil NotaCopyQA019 lama tetap disimpan.
2. Installer r4 terverifikasi dipasang pada lokasi QA. OAuth Desktop existing sudah configured/connected, sehingga tidak perlu mengganti akun atau mengimpor kredensial. Baseline5nota/4record pembayaran,settings,katalog dan pelanggan dicatat.
3. Jadwal11.29 didaftarkan. Semua jendela NotaCopy ditutup normal11.26;tidak ada proses UI. Task OS berjalan alami,tanpa Start-ScheduledTask/uploadmanual. Receipt verified dan exit0.
4. Google menampilkan tepat satu file baru,createdTime04:29:10UTC. File diunduh,hash arsip cocok dengan metadata Drive,manifest dan hash SQLite cocok,integrity_checkok/FK0;5nota/4payments sama. Siklus berikutnya tidak membuat duplikat.
5. Ditemukan P2:Windows menghilangkan Enabled=true default pada ekspor XML sehingga aplikasi salah melaporkan task tidak aktif. Perbaikan terbatas pada pemeriksaan status/kecocokan task;trigger,interval,keamanan,backupengine dan desain tidak berubah. Tiga tes regresi ditambah.
6. R6 dibangun memakai frontend r3 beku,versi0.1.9 dan identitas QA existing. Update tanpa uninstall mempertahankan data awal. Tepat satu nota QA baru ditambahkan untuk membuktikan snapshot baru setelah perubahan;nota/pembayaran existing tidak diubah.
7. R6:weekly→daily→simpan ulang menghasilkan status registeredtrue,satu task dan definitionfile yang tidak ditulis ulang. UI menampilkan Terdaftar pada sistem;tidak ada overflow pada screenshot1280px.
8. GUI ditutup normal11.40,sebelum target11.44. Task alami mengunggah tepat satu file baru,createdTime04:44:10UTC. Hash arsip dan snapshot valid,SQLite integrityok/FK0,6nota/4payments sama dengan data QA sebelum jadwal. Siklus berikutnya tidak menduplikasi file.
9. Jadwal asli harian21:00 nonaktif dipulihkan. Task uji tersisa0,UI ditutup. Semua5nota awal,settings,katalog dan pelanggan tetap sama;nota QA tambahan tetap tersedia. Dua file backup QA baru dibuat total pada dua percobaan;file lama tidak dihapus.

Checksum arsip r4:03447a18b71562a279a9b5b5dd614d74289362ac533398b2a749d17646f13e61.

Checksum arsip r6:${win.archiveSha256}.

## Android: hambatan aktual setelah izin background

APK tetap0.1.9/code1013;tidak dibangun ulang. Target11.25 didaftarkan pada akun Google QA non-penguji yang sebelumnya berhasil login. Pengguna menutup aplikasi normal dan mengeluarkannya dari recent apps,tanpa force stop. Tidak ada pemicu job paksa atau upload manual.

Awalnya MIUI melaporkan UIDREJECT_ALL dan bucketRARE. Pengguna mengatur Tanpa pembatasan dan Mulai otomatis. Setelahnya CONNECTIVITY terpenuhi;hambatan jaringan awal tidak lagi terlihat. Namun sistem melaporkan thermalstatus3 dan kedua job Restricted due to:thermal,meskipun syarat waktu/koneksi sudah terpenuhi. IsStatusOverridefalse saat diperiksa;perlindungan suhu tidak dimatikan.

${android.summary}

Konfigurasi jadwal awal weeklySabtu07:00 nonaktif sudah dipulihkan/registeredfalse. Izin background yang diatur sendiri oleh pengguna tidak dibatalkan. Data dan cadangan existing dipertahankan. Membuka aplikasi untuk cleanup dicatat terpisah;aktivitas setelah pembukaan tidak diklaim sebagai jadwal tertutup.

## Paket r6 dan hasil otomatis

Installer:NotaCopy-Drive-QA-0.1.9-Windows-x64-scheduler-status-fix-r6-setup.exe

SHA256:${hash}

Executable mentah:D495885692095A6CC25A65BFE9716D59DA91C050B1FCE6967DF2B8BDF503D6B7.

Payload terpasang:BDDDD556CED0981066A1BCEBFDF314510CA5DC8C388E2E843E8381AFAE0EB295. Perbedaannya hanya3byte penanda resmi Tauri UNK→NSS;seluruh byte lain identik. Pemeriksaan dilakukan di memori,tanpa memodifikasi binary. Windows tetap NotSigned sesuai QA existing.

Rust81PASS/1ignored;CredentialManager yang diabaikan telah diuji terpisah sebelumnya. Vitest501PASS/67file,typecheck,lint dan frontendbuildexit0. Kotlin tidak berubah;hasil3JVM sebelumnya tetap dirujuk. Tidak ada CSS/komponen/layout produk yang diubah oleh perbaikan scheduler ini.

File produk berubah dalam siklus ini hanya src-tauri/src/windows_background_scheduler.rs. File scripts QA,dokumentasi,manifest dan CSV ditambah/diperbarui. Perubahan UI lain di workingcopy dipertahankan,tidak ditimpa. Tidak menaikkan versi aplikasi,tidak mengubah signing/identitas/schema,tidak push repositori aplikasi.

## Bukti dan batas cakupan

Bukti berada di src-tauri/target/qa019-independent/scheduler-second:windows-runtime-verified.json,windows-r6-runtime-verified.json,windows-r6-setup.json,windows-r6-scheduler-registered.png,windows-r6-installed-integrity.json,windows-r6-cleanup-os.json,rust-regression.log,final-source-checks.json,android-probes.json dan android-final-result.json. Manifest/checksum terpisah tersedia dalam folder deliveryWindowsr6. Paket r3,r4 dan APKcode1013 tetap disimpan.

PASS Windows membuktikan jadwal alami dengan UI tertutup pada sesi pengguna login yang diuji. Ini belum membuktikan restartOS/perubahan zona waktu,offline/recovery,pencabutan izin akun,atau seluruh fault injection S04–S08 runtime. Hasil host untuk locking,jurnal,konkurensi dan restore tidak disamakan dengan bukti runtime matriks tersebut.

Rekap terbaru${latest.size}sub-skenario mandiri:${Object.entries(counts).map(([k,v])=>k+'='+v).join(', ')}. FAIL mencakup rekam reproduksi bug paket lama yang mempunyai retest perbaikan terpisah;CSV historis tidak dihapus.

## Langkah pengujian berikutnya

Windows:tidak perlu mengulang uji alami normal r6 pada paket/lingkungan yang sama. Lanjutkan matriks restart/offline/revocation/fault pada lingkungan QA yang aman tanpa memutus jaringan komputer bersama atau mengubah firewall.

Android:tunggu perangkat kembali pada suhu normal menurut OS. Gunakan izin background NotaCopy yang sudah dipilih pengguna;tetap hormati perlindungan suhu. Jalankan jadwal alami dengan aplikasi ditutup normal,periksa receipt/job/fileDrive/checksum,sebelum memberi PASS. Jangan menjanjikan eksekusi tepat menit tertentu atau setelah Force stop.
`
const readable=report.replace(/(\d)(nota|record|payments|file|siklus|tes|sub-skenario|byte|px|PASS|JVM)/g,'$1 $2').replace(/(Baseline|baseline|Jadwal|jadwal|normal|target|code|versi|tetap|Rust|Vitest|createdTime)(?=\d)/g,'$1 ').replace(/([,;])(?=\S)/g,'$1 ').replaceAll('mingguan21:00','mingguan 21:00').replaceAll('harian21:00','harian 21:00').replaceAll('weeklySabtu07:00','mingguan Sabtu 07:00').replaceAll('integrity_checkok/FK0','integrity_check = ok / foreign_key_check = 0').replaceAll('integrityok/FK0','integrity_check = ok / foreign_key_check = 0').replaceAll('Googlebaru','Google baru').replaceAll('filebaru','file baru').replaceAll('backupengine','backup engine').replaceAll('uploadmanual','upload manual').replaceAll('registeredtrue','registered = true').replaceAll('registeredfalse','registered = false').replaceAll('definitionfile','berkas definisi task').replaceAll('exit0','exit 0').replaceAll('suhu normal menurut OS','suhu normal menurut sistem operasi')
fs.writeFileSync('docs/LAPORAN_UJI_SCHEDULER_TERTUTUP_QA_0_1_9.md',readable)
const main='docs/LAPORAN_PENGUJIAN_MANDIRI_CODEX_QA_0_1_9.md',marker='<!-- scheduler-closed-followup -->',old=fs.readFileSync(main,'utf8');if(!old.includes(marker))fs.writeFileSync(main,`${marker}\n# Pembaruan pengujian scheduler tertutup\n\nWindows r4 dan r6 sekarang **PASS_SCHEDULER_RUNTIME** pada skenario jadwal alami yang diuji. Android code1013 **${android.status}**: ${android.summary}\n\nLihat [laporan scheduler lanjutan](LAPORAN_UJI_SCHEDULER_TERTUTUP_QA_0_1_9.md) untuk bukti dan paket r6. Semua hasil di bawah merupakan laporan sebelum tindak lanjut scheduler;pernyataan Windows masih terhambat OAuth telah digantikan hasil baru.\n\n---\n\n${old}`)
const entry=`\n## 31 Desember 2026 — Penutupan hasil uji scheduler tertutup\n\nWindowsr4 dan r6 PASS_SCHEDULER_RUNTIME dengan GUI tertutup,jadwal alami11.29/11.44,masing-masing1fileDrivebaru,checksum/manifest/SQLitevalid,tidakduplikatpadasiklusberikutnya. R6 memperbaiki P2statusdefaultEnabledXML;registrasiweekly/daily/idempotentdanUIterdaftarPASS. Original5nota/4paymentsWindows/settings/catalog/customersdipertahankan;ditambah1notaQAuntukr6. Jadwal21:00nonaktifdipulihkan/task0/UI0.TidakmembuatakunWindowsbaru.\n\nAndroid1013:${android.status}. ${android.summary} KonfigurasiawalweeklySabtu07:00nonaktifdipulihkan/registeredfalse;izinbackgroundpilihanpenggunadipertahankan. Rust81PASS1ignored;501Vitest/typecheck/lint/frontendbuildPASS. Desainr3beku,identitas/signing/schema/versiaplikasitetap.Tidakpushaplikasi. Laporan:docs/LAPORAN_UJI_SCHEDULER_TERTUTUP_QA_0_1_9.md;CSVQ4ditambah,tanpamenghapushistoris.\n`
const progress='docs/PROGRESS.md';if(!fs.readFileSync(progress,'utf8').includes('Penutupan hasil uji scheduler tertutup'))fs.appendFileSync(progress,entry)
const folder=manifestPath.slice(0,manifestPath.lastIndexOf('/'));for(const file of ['LAPORAN_UJI_SCHEDULER_TERTUTUP_QA_0_1_9.md','BUG_STATUS_TASK_SCHEDULER_WINDOWS_QA_0_1_9.md','HASIL_UJI_QA_0_1_9.csv'])fs.copyFileSync(`docs/${file}`,`${folder}/${file}`)
const proofFiles=['windows-r6-runtime-verified.json','android-final-result.json','android-cleanup-os.json','windows-r6-setup.json','windows-r6-cleanup-os.json','windows-r6-scheduler-ui.json','windows-r6-installed-integrity.json','rust-regression.log','final-source-checks.json'];manifest.evidenceHashes=proofFiles.map(file=>({file:`${out}/${file}`,sha256:crypto.createHash('sha256').update(fs.readFileSync(`${out}/${file}`)).digest('hex')}));manifest.documentHashes=['LAPORAN_UJI_SCHEDULER_TERTUTUP_QA_0_1_9.md','BUG_STATUS_TASK_SCHEDULER_WINDOWS_QA_0_1_9.md','HASIL_UJI_QA_0_1_9.csv'].map(file=>({file,sha256:crypto.createHash('sha256').update(fs.readFileSync(`docs/${file}`)).digest('hex')}));fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n');fs.copyFileSync(manifestPath,'docs/QA_0_1_9_SCHEDULER_RETEST_MANIFEST.json');console.log(JSON.stringify({counts,total:latest.size,windows:win.status,android:android.status,report:'docs/LAPORAN_UJI_SCHEDULER_TERTUTUP_QA_0_1_9.md'}))
