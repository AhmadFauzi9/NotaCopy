import fs from 'node:fs'
const root='src-tauri/target/qa019-stage-a-r8',at=new Date().toISOString(),sha='8EBC42B4A2C9F945231C9675D55460244F4859DE3EB96EB461CD4893C1D88EED'
const rows=[
 ['UPGRADE','PASS_PERANGKAT_ANDROID','Update tanpa uninstall dan integritas32nota27pembayaran','android-after-update.json'],
 ['FUNCTIONAL','PASS_PERANGKAT_ANDROID','6kelompok pembayaran/Pesanan termasuk idempotensi dan validasi','android/android-native-functional.json'],
 ['CATALOG','PASS_PERANGKAT_ANDROID','ATK simpan/batal; harga kosong berbeda Rp0','android/android-catalog.json'],
 ['PIUTANG','PASS_PERANGKAT_ANDROID','3nota menjadi2/1/0; nominal dan pemilihan benar','android/android-stage-a-r8-budi-sequence.json'],
 ['LOCAL-BACKUP','PASS_PERANGKAT_ANDROID','3permintaan dan pemeriksaan ulang hanya1filebaru;5restore hashtransaksi tetap','android/local-backup-and-restore.json'],
 ['SQLITE','PASS_PERANGKAT_ANDROID','45nota43pembayaran;integrityok/FK0/schema/nilaibisnisawal tetap','android-after-functional.json'],
 ['SCHEDULER','PASS_SCHEDULER_RUNTIME','WorkManager alami UItertutup;1Drivebaru/checksum/SQLitevalid;pengaturanawal dipulihkan','android/natural-scheduler-runtime.json'],
 ['SMART-UI','NOT VERIFIED','Parser/koreksi6000 terbukti;quickreply/checkout/simpan belumditutup;workspaceawal dipulihkan','android/android-smart-diagnostic.json'],
]
const quote=a=>a.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')
for(const file of ['docs/HASIL_UJI_QA_0_1_9.csv','docs/HASIL_UJI_TAHAP_A_QA_0_1_9_R8.csv']){
 const old=fs.readFileSync(file,'utf8');if(old.includes('"Q8A-UPGRADE"'))continue
 const lines=rows.map(([id,status,actual,evidence])=>quote(['Q8A-'+id,'Android fisik',actual,status,'BELUM ADA HASIL TERCATAT',actual,at,root+'/'+evidence,'Redmi Note9 Android12 MIUI13','QA0.1.9 r8',1015,sha,actual,'Sesuai perilaku existing tanpa data awal hilang',actual,'Cakupan terbatas; satu siklus scheduler bukan seluruh S04-S08; timestamp katalog berubah saat simpan existing']))
 fs.appendFileSync(file,(old.endsWith('\n')?'':'\n')+lines.join('\n')+'\n','utf8')
}
console.log(JSON.stringify({addedScenarioGroups:rows.length,physicalPass:6,schedulerRuntimePass:1,notVerified:1}))
