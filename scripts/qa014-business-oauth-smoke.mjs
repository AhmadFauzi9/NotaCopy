import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const folder='artifacts/qa014-business/oauth'
await mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 if(!process.env.QA014_HISTORY_ONLY)for(const width of [399,768,1440])for(const platform of ['Windows','Android']){
  const page=await browser.newPage({viewport:{width,height:1000}}),errors=[]
  page.setDefaultTimeout(12000);page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://localhost:5173/')
  await page.evaluate(async platform=>{
   const R=await import('/node_modules/.vite/deps/react.js'),D=await import('/node_modules/.vite/deps/react-dom_client.js')
   const React=R.default??R,createRoot=D.createRoot??D.default.createRoot
   const {NativeDriveBackupPanel}=await import('/src/features/settings/NativeDriveBackupPanel.tsx')
   let connected=false,email=null;const attempts=new Map()
   const status=async()=>({configured:true,connected,email})
   const adapter={status,connect:id=>new Promise((resolve,reject)=>attempts.set(id,{resolve,reject,cancelled:false})),cancelConnect:async id=>{const a=attempts.get(id);if(a)a.cancelled=true;return{cancelled:!!a}},disconnect:async()=>{connected=false},history:async()=>({deviceId:'qa',files:[]})}
   const schedule={config:{enabled:false,frequency:'daily',weekday:0,time:'21:00'},status:'disabled',attempts:0,blocked:false}
   const schedulerAdapter={status:async()=>schedule,save:async()=>schedule,tick:async()=>schedule,retry:async()=>schedule}
   document.getElementById('root').style.display='none';const node=document.createElement('main');node.id='qa014';node.style.cssText='padding:16px;max-width:1100px;margin:auto;min-height:100vh';document.body.append(node)
   createRoot(node).render(React.createElement(NativeDriveBackupPanel,{platform,adapter,schedulerAdapter}))
   window.__auth014={ids:()=>[...attempts.keys()],success:(id,address)=>{const a=attempts.get(id);if(!a.cancelled){connected=true;email=address}a.resolve({configured:true,connected:true,email:address})},error:(id,message)=>attempts.get(id).reject(Error(message))}
  },platform)
  const fixture=page.locator('#qa014'),connect=fixture.getByRole('button',{name:'Hubungkan Akun Google',exact:true}),cancel=fixture.getByRole('button',{name:'Batal',exact:true})
  await connect.click();await cancel.waitFor();assert.equal(await fixture.getByRole('button',{name:/Menghubungkan/}).isDisabled(),true)
  const first=(await page.evaluate(()=>window.__auth014.ids()))[0]
  await page.screenshot({path:`${folder}/oauth-${platform}-${width}.png`,fullPage:true})
  await cancel.click();await connect.waitFor({state:'visible'});await fixture.getByText('Penghubungan akun Google dibatalkan.',{exact:true}).waitFor()
  await connect.click();await cancel.waitFor();const second=(await page.evaluate(()=>window.__auth014.ids()))[1]
  await page.evaluate(id=>window.__auth014.success(id,'stale@example.test'),first)
  assert.equal(await fixture.getByText(/stale@example.test/).count(),0);await cancel.waitFor()
  await cancel.click();await connect.click();await cancel.waitFor()
  let ids=await page.evaluate(()=>window.__auth014.ids())
  await page.evaluate(id=>window.__auth014.error(id,'Google menolak akses (access_denied). Izin mungkin ditolak; periksa Test users jika masih Testing.'),ids.at(-1))
  await fixture.getByRole('alert').filter({hasText:'access_denied'}).waitFor();assert.equal(await cancel.count(),0)
  await connect.click();await cancel.waitFor();ids=await page.evaluate(()=>window.__auth014.ids())
  await page.evaluate(id=>window.__auth014.error(id,'Penghubungan belum selesai dalam 3 menit. Coba hubungkan kembali.'),ids.at(-1))
  await fixture.getByRole('alert').filter({hasText:'3 menit'}).waitFor();assert.equal(await cancel.count(),0)
  await connect.click();await cancel.waitFor();ids=await page.evaluate(()=>window.__auth014.ids())
  await page.evaluate(id=>window.__auth014.success(id,'akun-b@example.test'),ids.at(-1))
  await fixture.getByText(/Izin tersimpan.*akun-b@example.test/).waitFor();assert.equal(await cancel.count(),0)
  await page.evaluate(id=>window.__auth014.success(id,'old-b@example.test'),second)
  assert.equal(await fixture.getByText(/old-b@example.test/).count(),0)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[])
  await page.close();console.log(`PASS OAuth UI mock ${platform}/${width}: cancel/reconnect/stale callbacks/denial/timeout/one attempt`)
 }

}finally{await browser.close()}
