import {chromium} from 'playwright'
import {writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {routes,slug} from './theme-qa/pages.mjs'
const folder='artifacts/action-system-v3'
const origin=process.env.NOTACOPY_QA_ORIGIN??'http://localhost:5174'
const snapshot=JSON.parse(await readFile(folder+'/native-before.json','utf8')),changed=[]
for(const item of snapshot){try{if(createHash('sha256').update(await readFile(item.file)).digest('hex')!==item.sha256)changed.push(item.file)}catch{changed.push(item.file)}}
await writeFile(folder+'/native-integrity.json',JSON.stringify({files:snapshot.length,changed,result:changed.length?'FAIL':'PASS unchanged since V3 audit'},null,2));if(changed.length)throw Error('Native files changed: '+changed.join(','))
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),screens=[]
try{for(const width of (process.env.ACTION_V3_MOBILE_ONLY?[399]:[399,1440]))for(const theme of ['light','dark']){
 const page=await browser.newPage({viewport:{width,height:1000},hasTouch:width<1024});page.setDefaultTimeout(30000);page.setDefaultNavigationTimeout(60000)
 await page.addInitScript(theme=>localStorage.setItem('notacopy-demo-theme-v1',theme==='dark'?'Gelap':'Terang'),theme)
 for(const route of [...routes,'/pengaturan','/layanan','/template','/backup','/lisensi','/pengaturan/profil','/tidak-ada']){
  await page.goto(origin+route,{waitUntil:'domcontentloaded'});await page.locator('.main-area main').first().waitFor();await page.evaluate(()=>document.fonts.ready);await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'})
  await page.screenshot({path:`${folder}/after-${slug(route)}-${theme}-${width}.png`})
 }
 await page.goto(origin+'/transaksi',{waitUntil:'domcontentloaded'});await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'});const trigger=page.getByRole('button',{name:/^Lunasi nota /}).first();await trigger.waitFor()
 const id=(await trigger.getAttribute('aria-label')).replace('Lunasi nota ','')
 await page.getByRole('button',{name:`Detail nota ${id}`,exact:true}).click();await page.getByRole('dialog',{name:'Detail nota',exact:true}).waitFor();await page.locator('.payment-history-readonly summary').click()
 const detail=`after-detail-${theme}-${width}.png`;await page.screenshot({path:`${folder}/${detail}`});screens.push(detail)
 await page.getByRole('button',{name:/^Lunasi nota /}).filter({visible:true}).last().click();await page.getByRole('dialog',{name:'Catat pembayaran',exact:true}).waitFor();const payment=`after-payment-${theme}-${width}.png`;await page.screenshot({path:`${folder}/${payment}`});screens.push(payment)
 await page.getByRole('button',{name:'Batal',exact:true}).click();await page.getByRole('button',{name:'Tutup detail',exact:true}).click()
 await page.locator(`tr[data-transaction-id="${id}"] .transaction-menu-trigger`).click();await page.getByRole('menu',{name:'Tindakan nota'}).waitFor();const menu=`after-menu-${theme}-${width}.png`;await page.screenshot({path:`${folder}/${menu}`});screens.push(menu)
 await page.close();console.log('Captured '+width+'/'+theme)
}await writeFile(folder+'/review-screens.json',JSON.stringify(screens,null,2));console.log('PASS native '+snapshot.length+' hashes unchanged; '+screens.length+' interaction screenshots')}finally{await browser.close()}
