import fs from 'node:fs'
import crypto from 'node:crypto'
const out='src-tauri/target/qa019-independent',csvPath='docs/HASIL_UJI_QA_0_1_9.csv'
const packages={wr3:{version:'0.1.9 r3',hash:'C4817AE941103FE3C46A8CCE98FD61175014259298FC50FDE1F893164E333734'},wr4:{version:'0.1.9 Windows r4',hash:'C84E6ED2DCC6303EB266037C6BA5B3B37596F964B34DA09A426A371635E5CC46'},ar3:{version:'0.1.9 Android r3',code:1011,hash:'AA9C8CB83CAC50D55BA9C20B48FDB04AEB559D9306866A50BE00BEBE53344547'},ar4:{version:'0.1.9 Android r4',code:1012,hash:'CBA61F88C1C6EF57D3EF900638B7A7B61E728FF9A33281C88D294CF045C01E15'},host:{version:'QA0.1.9 host/source; lihat batas snapshot',hash:''}}
const cases=[
 ['PKG-R3','Windows+Android','host','PASS_AUTO','Checksum paket final r3','Hash kedua paket persis cocok manifest','package-hash.json'],
 ['AUTO-VITEST','Host Windows','host','PASS_AUTO','Seluruh Vitest','501 PASS /67 file','vitest-current.log'],
 ['AUTO-RUST','Host Windows','host','PASS_AUTO','Seluruh Rust fitur Windows QA','74 PASS/1ignored pada suite biasa','rust-feature-regression.log'],
 ['AUTO-CREDENTIAL','Host Windows Credential Manager','host','PASS_AUTO','Tes Rust yang diabaikan dijalankan terpisah','1 PASS; entri dummy acak dihapus; total75tesRust dijalankan','windows-credential-isolated.log'],
 ['AUTO-KOTLIN','Host JVM','host','PASS_AUTO','WorkManager JVM snapshot r3','3 PASS;sourceKotlin tetap; bukan jadwal alami','existing-evidence.json'],
 ['AUTO-TYPECHECK','Host Windows','host','PASS_AUTO','Typecheck','Lulus pada workingcopy saat dijalankan','typecheck-current.log'],
 ['AUTO-LINT','Host Windows','host','PASS_AUTO','Lint','Lulus pada workingcopy saat dijalankan','lint-current.log'],
 ['AUTO-FRONTEND','Host Windows','host','PASS_AUTO','Frontend build','Lulus; warningchunkexisting; bukanfrontendpaketbeku','frontend-current.log'],
 ['BUG-WINDOWS-R3','Windows x64','wr3','FAIL','P1 fitur Drive/headless paket r3','Drive unavailable; runnerexit2/no receipt3kali; diperbaiki r4','BUG-P1-BUILD-FEATURE.json'],
 ['BUG-ANDROID-R3','M2003J15SC Android12','ar3','FAIL','P1 panel Drive hilang','Nativeavailablefalse pada HP; diperbaiki code1012','android-drive-readonly.json'],
 ['N01-WINDOWS-R3','Windows QA NotaCopyQA019','wr3','PASS_NATIVE_WINDOWS','Update0.1.8 ke finalr3 tanpa uninstall','5nota/settings/catalog/customers/backup identik','windows-upgrade-verify-r3.json'],
 ['N01-WINDOWS-R4','Windows QA NotaCopyQA019','wr4','PASS_NATIVE_WINDOWS','Update r3 ke koreksi r4','Semua data baseline identik; Driveavailabletrue','windows-upgrade-verify-r4.json'],
 ['N01-ANDROID-R4','Android fisik QA','ar4','PASS_PERANGKAT_ANDROID','Updatecode1011 ke1012 tanpa uninstall','25nota/settings/catalog/customers/backup identik; Driveavailabletrue','android-upgrade-after-code1012.json'],
 ['PKG-ANDROID-R4','Host Android build tools','ar4','PASS_AUTO','Verifikasi ABI/signature/aset/JNI/Worker/16KB','Semua pemeriksaan lulus; signerQA tetap','android-code1012-verification.log'],
 ['PKG-FEATURE-R4','Host Android build','ar4','PASS_AUTO','Fitur Cargo yang benar pada hasil build','ExplicitCLI dan fingerprint drive-android-qa terverifikasi','android-r4-feature-verification.json'],
 ['N02-WINDOWS','Windows QA','wr4','NOT VERIFIED','Freshinstall0.1.9 sembilan layanan kosong','Profilnative dipakai upgrade0.1.8; cakupanhost/browserterpisah','windows-upgrade-seed.json'],
 ['N02-ANDROID','Android QA','ar4','NOT VERIFIED','Freshinstall0.1.9 sembilan layanan kosong','Hanya update data existing; tidak uninstall/reset','android-upgrade-after-code1012.json'],
 ['N03-WINDOWS-UI','Windows QA','wr4','PASS_NATIVE_WINDOWS','Pembayaran UI dan pembatalan dialog','10.000+40.000 lunas; Batal tidak menulis; statuspengerjaantetap','windows-native-functional-resume.json'],
 ['N03-WINDOWS-GUARD','Windows QA','wr4','PASS_NATIVE_WINDOWS','Overpay/editlunas/DP/cancelpaid','Semua ditolak tanpa perubahan','windows-native-functional-resume.json'],
 ['N03-WINDOWS-DUP','Windows QA','wr4','PASS_NATIVE_WINDOWS','Dua pembayaran bersamaan dengan ID sama','Hanya1record bertambah','windows-native-functional-resume.json'],
 ['N03-WINDOWS-ACCESS','Windows QA','wr4','PASS_NATIVE_WINDOWS','Empat akses memakai dialog sama','Transaksi/Pesanan/Detail/Piutang benar; dialog Batal tidak menulis','windows-native-additional.json'],
 ['N03-WINDOWS-CORRECTION','Windows QA','wr4','PASS_NATIVE_WINDOWS','Koreksi native dengan alasan','Record asli cancelled,audittrailbertambah,statuspesanantetap','windows-native-additional.json'],
 ['N03-ANDROID-NATIVE','Android fisik QA','ar4','PASS_PERANGKAT_ANDROID','Konkurensi/overpay/cancelpaid/koreksi native','ID pembayaran sama sekali;guards/koreksi lulus;UIbelum','android-native-functional.json'],
 ['N04-WINDOWS','Windows QA','wr4','PASS_NATIVE_WINDOWS','Pesananstatus/tab/legacy/pin/manual','Lima tab,defaultProses,legacyMenunggu,progress/manual,pin,search lulus','windows-native-additional.json'],
 ['N04-ANDROID-NATIVE','Android fisik QA','ar4','PASS_PERANGKAT_ANDROID','Status/pin melalui nativeIPC','LegacyMenunggu→Selesai→Diambil→Dalamproses tanpa pembayaran','android-native-workflow.json'],
 ['N05-WINDOWS','Windows QA WebView responsif','wr4','PASS_NATIVE_WINDOWS','Pesanan/Piutang/Backup×4lebar×2tema','24screenshot; computed nohorizontaloverflow; bukanHP','windows-native-visual-light.json'],
 ['N05-WINDOWS-CARD','Windows QA WebView399','wr4','PASS_NATIVE_WINDOWS','Ketuk kartu Pesanan','Membuka Detail yang benar','windows-native-additional.json'],
 ['N05-ANDROID-UI','Android fisik QA','ar4','BLOCKED','Uji tombol/screenshot/scroll','HPterkunci/viewport0; menungguunlock; INJECT_EVENTS ditolak MIUI','android-render-diagnostic.json'],
 ['N06-WINDOWS','Windows QA','wr4','PASS_NATIVE_WINDOWS','Budi tiga nota dibayar satu per satu lewatUI','Tagihan3→2→1→0;sisa150000→100000→25000→0;historytetap','windows-budi-sequence.json'],
 ['N06-ANDROID-SEED','Android fisik QA','ar4','PASS_PERANGKAT_ANDROID','Budi3notaQA padaSQLite','200000/paid50000/sisa150000;3IDnota1customer','android-native-functional.json'],
 ['N06-ANDROID-UI','Android fisik QA','ar4','BLOCKED','AlurUI3→2→1→0','Seed/nativeguards lulus;UIterhenti padaHPterkunci','android-render-diagnostic.json'],
 ['N07-WINDOWS','Windows QA','wr4','BLOCKED','Cetak/PDF via dialognative','Printervirtualada;alatWindowsCUA dibatasipenggunaan','existing-evidence.json'],
 ['N07-ANDROID','Android fisik QA','ar4','BLOCKED','SimpanPDF/bagikanAndroid','DialogOS butuhinteraksi;inputADBditolak;HPterkunci','android-render-diagnostic.json'],
 ['N08-WINDOWS','Windows QA','wr4','BLOCKED','Backup/restore lewat aplikasi terpasang','Scopefilemenolakpathyangbelumdipilih;dialogWindowsbelumotomatis','windows-native-soak.json'],
 ['N08-ANDROID','Android fisik QA','ar4','BLOCKED','Backup/restore lewatSAF','Belum memilihfilemelaluidialogOS;tidakmemintasizin','android-render-diagnostic.json'],
 ['DB-ANDROID','Host SQLite dari perangkat fisik QA','ar4','PASS_AUTO','Inspeksi salinan DB+WAL berhashstabil','integrity_checkok;FK0;28nota23payments saatdisalin','android-sqlite-inspection.json'],
 ['DB-ANDROID-EXISTING','Android fisik QA','ar4','PASS_PERANGKAT_ANDROID','Periksa data existing setelah tes','25notaexisting/settings/catalog/customerstetapidentik','android-existing-data-verified.json'],
 ['STARTUP-ANDROID','Android fisik QA','ar4','PASS_PERANGKAT_ANDROID','Startup dan crashbufferPID','Prosesbaru hidup;0fatalrecord padaPIDsekarang','android-code1012-crash-summary.json'],
 ['S01-WINDOWS','Windows QA','wr4','PASS_NATIVE_WINDOWS','Validasi/simpan konfigurasi nonaktif','Daily/weeklyvalid,invalidditolak,konfigdikembalikan','windows-native-schedule-safety.json'],
 ['S01-ANDROID','Android fisik QA','ar4','PASS_PERANGKAT_ANDROID','Validasi jadwal nonaktif native','Simpandaily/invalidditolak/konfigweeklylamadikembalikan;workerfalse','android-native-workflow.json'],
 ['S02-INFRA','Windows Task Scheduler host diagnostic','host','PASS_AUTO','Satu taskOS dipicu alami','Buktifilelokal;tanpamanualtrigger;taskdibersihkan;BUKANGooglebackup','natural-task-result.json'],
 ['HEADLESS-WINDOWS','Windows executableQA isolatedAPPDATA','wr4','PASS_AUTO','20eksekusiheadlessjadwalnonaktif','Exit0/receiptdisabled;BUKAN20uploadjadwalalami','fixed-headless-20.json'],
 ['SOAK-NATIVE-WINDOWS','Windows QA','wr4','PASS_NATIVE_WINDOWS','50nota30pembayaran20status20restart','Setiaprestart55nota36paymentrecorddanconfigidentik','windows-native-restart-cycles.json'],
 ['SOAK-HOST','Host SQLite terisolasi','host','PASS_AUTO','50nota/30pay/20status/20reopen/10snapshot/5copiedrestore','Lulus diagnostik;BUKANnativeBackupEngine/restoreUI','vitest-current.log'],
 ['EMULATOR','Android emulator','ar4','BLOCKED','Emulator ARM64','AVD/systemimageARM64tidaktersedia','existing-evidence.json'],
 ['PRINT-PHYSICAL','Printerfisik','host','SKIPPED','Cetak pada kertas','Hardwarepengujianfisiktidaktersedia;tidakmengirimdokumen','existing-evidence.json'],
]
for(const platform of ['Windows','Android'])for(const id of ['S02','S03','S04','S05','S06','S07','S08']){
 if((platform==='Windows'&&id==='S03')||(platform==='Android'&&id==='S02'))continue
 cases.push([id+'-'+platform.toUpperCase()+'-RUNTIME',platform+' QA',platform==='Windows'?'wr4':'ar4','BLOCKED',id+' runtime end-to-end scheduler/Google',platform==='Windows'?'OAuthDesktopQA belumdisiapkan;tidakmenyamakanteshostdenganruntime':'MenunggukonfirmasiakunGoogleQA/unlock;belumuploaddanmenungguscheduler',platform==='Windows'?'windows-native-schedule-safety.json':'android-drive-status-code1012.json'])
}
const records=cases.map(([id,platform,key,status,scenario,actual,evidence])=>{const pack=packages[key],file=out+'/'+evidence;return {ID:'Q2-'+id,Platform:platform,Skenario:scenario,Status_pengembang:status,Hasil_pengguna:'BELUM ADA HASIL TERCATAT',Catatan:actual,Tanggal:fs.existsSync(file)?fs.statSync(file).mtime.toISOString():new Date().toISOString(),Bukti:file,Lingkungan:platform.includes('Windows QA')?'AkunNotaCopyQA019/Windows10build19045':platform.includes('Android fisik')?'M2003J15SC Android12 ARM64':'Lihat scope bukti; bukan klaim perangkat fisik',Paket:pack.version,VersionCode:pack.code??'',HashPaket:pack.hash,Langkah:scenario+'; lihat harness dan bukti terlampir',HasilDiharapkan:'Sesuai skenario tanpa mengubah data pengguna atau melewati validasi',HasilAktual:actual,Batas:'Cakupan parsial tidak berarti seluruh N/S lulus; hasil host/mock bukan schedulerGoogle nyata'}})
function parse(text){const rows=[];let row=[],field='',quote=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quote&&text[i+1]==='"'){field+='"';i++}else quote=!quote}else if(c===','&&!quote){row.push(field);field=''}else if(c==='\n'&&!quote){row.push(field.replace(/\r$/,''));rows.push(row);row=[];field=''}else field+=c}if(field||row.length){row.push(field.replace(/\r$/,''));rows.push(row)}return rows}
const old=fs.readFileSync(csvPath),backup=out+'/HASIL_UJI_QA_0_1_9-before-independent.csv';if(!fs.existsSync(backup))fs.writeFileSync(backup,old)
const data=parse(old.toString('utf8').replace(/^\uFEFF/,'')),oldHeaders=data.shift(),oldRows=data.filter(r=>r.some(Boolean)).map(r=>Object.fromEntries(oldHeaders.map((h,i)=>[h,r[i]??'']))),headers=[...new Set([...oldHeaders,...Object.keys(records[0])])],ids=new Set(oldRows.map(r=>r.ID)),added=records.filter(r=>!ids.has(r.ID)),rows=[...oldRows,...added],quote=v=>'"'+String(v??'').replaceAll('"','""')+'"'
fs.writeFileSync(csvPath,[headers,...rows.map(r=>headers.map(h=>r[h]??''))].map(r=>r.map(quote).join(',')).join('\r\n')+'\r\n')
const counts={};for(const r of records)counts[r.Status_pengembang]=(counts[r.Status_pengembang]??0)+1
fs.writeFileSync(out+'/independent-scenarios.json',JSON.stringify({generatedAt:new Date().toISOString(),historicalCsvSha256:crypto.createHash('sha256').update(fs.readFileSync(backup)).digest('hex'),scope:'Q2 detailed scenarios only; exclude historical rows from totals; old FAIL remains after fix',counts,total:records.length,records},null,2));console.log(JSON.stringify({added:added.length,totalDetailedScenarios:records.length,counts}))
