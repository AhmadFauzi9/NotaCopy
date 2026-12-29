import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
await mkdir('artifacts/drive-recovery',{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 for(const width of [399,768,1440])for(const platform of ['Windows','Android']){
  const page=await browser.newPage({viewport:{width,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://localhost:5173/')
  await page.evaluate(async platform=>{
   const reactModule=await import('/node_modules/.vite/deps/react.js'),domModule=await import('/node_modules/.vite/deps/react-dom_client.js')
   const React=reactModule.default??reactModule,createRoot=domModule.createRoot??domModule.default.createRoot
   const {NativeDriveBackupPanel}=await import('/src/features/settings/NativeDriveBackupPanel.tsx'),{notifyDriveChange}=await import('/src/platform/driveChanges.ts')
   let account='A',next='B',connected=true,online=false,historyCalls=0
   let schedule={config:{enabled:true,frequency:'daily',weekday:0,time:'21:00'},email:'A@example.test',status:'deferred',message:'Tidak dapat terhubung ke Google. Periksa internet lalu coba lagi.',retryAt:Math.floor(Date.now()/1000)+300,attempts:1,blocked:false}
   const status=async()=>({configured:true,connected,email:connected?`${account}@example.test`:null})
   const adapter={status,available:async()=>({available:true}),configure:async()=>{},connect:async()=>{if(next==='cancel')throw Error('Pemilihan akun Google dibatalkan.');connected=true;account=next;notifyDriveChange({kind:'account'});return status()},disconnect:async()=>{connected=false;schedule={...schedule,config:{...schedule.config,enabled:false},email:undefined,status:'disabled',retryAt:undefined,message:'Setujui jadwal untuk akun yang dipilih.'};notifyDriveChange({kind:'account'})},history:async()=>{historyCalls++;if(!online)throw Error('Tidak dapat terhubung ke Google. Periksa internet lalu coba lagi.');return{deviceId:account,files:[{id:account,name:`${account}-only.notacopy`,size:'100',verified:true}]}},upload:async()=>{schedule={...schedule,status:'verified',retryAt:undefined,message:'Backup terverifikasi',lastVerifiedAt:Math.floor(Date.now()/1000)};notifyDriveChange({kind:'backup'});return{ticket:account,path:`${account}.notacopy`,bytes:100,verified:true}},download:async()=>({ticket:account,path:`${account}.notacopy`,bytes:100,verified:true}),remove:async()=>{},restore:async()=>{},exportLocal:async()=>{},restoreLocal:async()=>{}}
   const schedulerAdapter={status:async()=>structuredClone(schedule),save:async config=>({...schedule,config}),tick:async()=>schedule,retry:async()=>{if(!online)throw Error('Periksa internet');return schedule}}
   document.getElementById('root').style.display='none'
   const node=document.createElement('main');node.id='recovery-fixture';node.style.cssText='padding:12px;max-width:1100px;margin:auto;background:#fff;min-height:100vh';document.body.append(node)
   createRoot(node).render(React.createElement(NativeDriveBackupPanel,{platform,adapter,schedulerAdapter}))
   window.__recovery={online:()=>{online=true},choose:value=>{next=value},snapshot:()=>({account,connected,historyCalls}),verified:()=>{schedule={...schedule,status:'verified',message:'Backup terverifikasi',retryAt:undefined,attempts:0,lastVerifiedAt:Math.floor(Date.now()/1000)};notifyDriveChange({kind:'schedule',status:structuredClone(schedule)})}}
  },platform)
  const fixture=page.locator('#recovery-fixture'),panel=fixture.getByRole('region',{name:`Cadangan ${platform} QA`,exact:true})
  await panel.getByText(/Izin tersimpan.*A@example.test/).waitFor()
  await panel.getByRole('button',{name:'Muat riwayat',exact:true}).click();await panel.getByRole('alert').filter({hasText:'Periksa internet'}).waitFor()
  await panel.getByText(/Izin tersimpan.*A@example.test/).waitFor();await panel.getByText(/Percobaan berikutnya/).waitFor()
  // Recovery is emitted by the automatic tick, not by the history reload button.
  await page.evaluate(()=>{window.__recovery.online();window.__recovery.verified()})
  await panel.getByText('A-only.notacopy',{exact:true}).waitFor();await panel.getByRole('region',{name:'Jadwal backup Google Drive'}).getByText('Backup terverifikasi',{exact:true}).first().waitFor()
  assert.equal(await panel.getByRole('alert').count(),0);assert.equal(await panel.getByText(/Percobaan berikutnya/).count(),0)
  await panel.getByRole('button',{name:'Putuskan Akun',exact:true}).click();await panel.getByRole('button',{name:'Hubungkan Akun Google',exact:true}).waitFor()
  await page.evaluate(()=>window.__recovery.choose('cancel'));await panel.getByRole('button',{name:'Hubungkan Akun Google',exact:true}).click();await panel.getByText(/Penghubungan akun Google dibatalkan/).waitFor()
  assert.equal((await page.evaluate(()=>window.__recovery.snapshot())).connected,false)
  await page.evaluate(()=>window.__recovery.choose('B'));await panel.getByRole('button',{name:'Hubungkan Akun Google',exact:true}).click();await panel.getByText(/Izin tersimpan.*B@example.test/).waitFor();await panel.getByText('B-only.notacopy',{exact:true}).waitFor()
  assert.equal(await panel.getByText('A-only.notacopy',{exact:true}).count(),0)
  await panel.getByRole('region',{name:'Jadwal backup Google Drive'}).getByText('Tidak aktif',{exact:true}).waitFor()
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[])
  await page.screenshot({path:`artifacts/drive-recovery/${platform}-${width}.png`,fullPage:true});await page.close()
  console.log(`PASS MOCK ${platform} ${width}: cached email offline, timer result clears error/retry, chooser cancel then A-to-B, no A history, consent disabled, containment`)
 }
}finally{await browser.close()}
