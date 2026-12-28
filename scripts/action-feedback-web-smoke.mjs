import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const directory='docs/testing/action-feedback'
await fs.mkdir(directory,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 for(const width of [399,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1000}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://localhost:5173/backup?drivePreview=android')
  const notices=page.getByRole('complementary',{name:'Pemberitahuan'}),panel=page.getByRole('region',{name:'Cadangan Android QA'})
  await panel.getByRole('button',{name:'Hubungkan Akun Google',exact:true}).click()
  await notices.getByText('Akun Google berhasil terhubung.',{exact:true}).waitFor()
  await panel.getByRole('button',{name:'Backup Sekarang',exact:true}).click()
  await notices.getByText('Backup berhasil diunggah dan diperiksa. Data cadangan siap digunakan.',{exact:true}).waitFor()
  assert.match(await panel.innerText(),/NotaCopy-QA-2026-12-28_\d{2}-\d{2}-\d{2}[+-]\d{4}-contoh-1\.notacopy/)
  await page.screenshot({path:`${directory}/backup-${width}.png`,fullPage:true})
  const contained=await notices.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1})
  assert.ok(contained)
  await notices.getByRole('button',{name:'Tutup pemberitahuan Berhasil'}).click()
  assert.equal(await notices.locator('article').count(),0)
  // Exercise actual repository/provider result boundaries with an isolated mock.
  await page.evaluate(async()=>{
   const reactModule=await import('/node_modules/.vite/deps/react.js'),React=reactModule.default??reactModule,DOM=await import('/node_modules/.vite/deps/react-dom_client.js'),{createRoot}=DOM.default??DOM
   const providerUrl='/src/state/DemoProvider.tsx',providerSource=await (await fetch(providerUrl)).text()
   const contextUrl=providerSource.match(/from ["']([^"']*demo-context\.ts[^"']*)["']/)[1]
   const {DemoProvider}=await import(providerUrl),{useDemo}=await import(contextUrl)
   const {MockTransactionRepository}=await import('/src/repositories/mock/MockTransactionRepository.ts')
   const {MockSettingsRepository}=await import('/src/repositories/mock/MockSettingsRepository.ts')
   const settingsRepository=new MockSettingsRepository()
   const repo=new MockTransactionRepository(),note={...repo.list()[0],id:'QA-feedback',customer:'QA Feedback',draft:false}
   let fail=false;const save=repo.save.bind(repo)
   repo.save=t=>{if(fail)throw new Error('Penyimpanan QA tidak tersedia');return save(t)}
   function Controls(){const state=useDemo();return React.createElement('div',null,
    React.createElement('button',{onClick:async()=>{fail=false;await state.saveAndGet(note)}},'QA simpan'),
    React.createElement('button',{onClick:async()=>{fail=true;await state.saveAndGet(note)}},'QA gagal'))}
   const host=document.createElement('section');host.id='feedback-test-controls';host.style.cssText='position:fixed;bottom:90px;left:50%;transform:translateX(-50%);z-index:150;background:white;padding:12px';document.body.appendChild(host)
   createRoot(host).render(React.createElement(DemoProvider,{repository:repo,settingsRepository},React.createElement(Controls)))
  })
  await page.waitForTimeout(600);if(errors.length)throw new Error(errors.join(' | '))
  await page.getByRole('button',{name:'QA simpan',exact:true}).click()
  await notices.getByText('Nota berhasil disimpan.',{exact:true}).waitFor()
  await notices.getByRole('button',{name:'Tutup pemberitahuan Berhasil'}).click()
  await page.getByRole('button',{name:'QA gagal',exact:true}).click()
  await notices.getByRole('alert').waitFor()
  assert.match(await notices.innerText(),/Transaksi gagal disimpan/)
  assert.equal(await notices.locator('.app-feedback-success').count(),0)
  await page.screenshot({path:`${directory}/save-error-${width}.png`,fullPage:true})
  await notices.getByRole('button',{name:'Tutup pemberitahuan Belum berhasil'}).click()
  assert.deepEqual(errors,[])
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  console.log(`PASS ${width}: backup verified success/date-time name; provider save success/failure; close; containment. Mock only.`)
  await page.close()
 }
}finally{await browser.close()}
