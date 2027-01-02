import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const folder='src-tauri/target/smart-chat-fix-2027-01-01'
const base=process.env.NOTACOPY_QA_URL||'http://localhost:5173'
await fs.mkdir(folder,{recursive:true})
const baseline=JSON.parse(await fs.readFile(`${folder}/before.json`,'utf8'))
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
const rows=[]
try {
  for(const width of [320,399,768,1440])for(const theme of ['Terang','Gelap']) {
    const page=await browser.newPage({viewport:{width,height:1000}}),errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(theme=>localStorage.setItem('notacopy-demo-theme-v1',theme),theme)
    await page.goto(`${base}/buat-nota`)
    await page.getByRole('button',{name:'Smart Input',exact:true}).click()
    const panel=page.locator('.smart-input-panel'),follow=page.getByLabel('Lengkapi lewat percakapan',{exact:true})
    const styles=await panel.evaluate(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return{background:s.backgroundColor,color:s.color,padding:s.padding,borderRadius:s.borderRadius,width:r.width,height:r.height,font:s.font}})
    assert.deepEqual(styles,baseline.find(r=>r.width===width&&r.theme===theme).styles,'existing panel style/layout changed')
    await page.screenshot({path:`${folder}/after-${width}-${theme}.png`,fullPage:true})
    const send=async text=>{await page.getByRole('textbox',{name:'Pesan transaksi',exact:true}).fill(text);await page.getByRole('button',{name:'Kirim',exact:true}).click()}
    const messages=page.locator('.smart-message-list')
    const count=async n=>page.waitForFunction(n=>document.querySelectorAll('.invoice-item').length===n,n)
    const waitMessage=async pattern=>{await messages.getByText(pattern).last().waitFor()}
    for(const text of ['fc a4 1O lembar satu sisi','fc a4 -5 lembar satu sisi','fc a4 1,5 lembar satu sisi','bayar 25O tunai','bayar 20000 tunai transfer']) {
      await send(text)
      await waitMessage(/angka bercampur huruf|plus\/minus|pecahan|satu nominal dan satu metode/)
      await count(0)
      assert.equal(await follow.count(),0,'invalid message created pending proposal')
      assert.equal(await page.getByRole('button',{name:'Isian sudah benar',exact:true}).count(),0)
    }
    await send('a4 50 lembar')
    await follow.getByText('Pilih layanan yang dimaksud.',{exact:true}).waitFor()
    await follow.getByRole('button',{name:'Fotocopy A4',exact:true}).or(follow.getByRole('button',{name:'Fotokopi A4',exact:true})).click()
    if(await follow.getByRole('button',{name:'Lewati',exact:true}).count())await follow.getByRole('button',{name:'Lewati',exact:true}).click()
    await follow.getByText('Satu sisi atau dua sisi?',{exact:true}).waitFor()
    await send('1O')
    await waitMessage(/Ada angka bercampur huruf/)
    await count(0)
    await follow.getByRole('button',{name:'Dua sisi',exact:true}).click()
    await count(1)
    assert.match(await page.locator('.smart-form-record').first().innerText(),/50 lembar/)
    const before=await page.locator('.invoice-item').allTextContents()
    for(const text of ['ubah item 1 -5 lembar satu sisi','yang tadi jadi 1O','ubah item 1 tarif dua sisi 25O','ubah item 1 tarif dua sisi 1000 500','ubah item 1 tarif dua sisi 1000 dan dua sisi 500']) {
      await send(text)
      await waitMessage(/angka bercampur huruf|plus\/minus|Tulis satu tarif yang jelas/)
      assert.deepEqual(await page.locator('.invoice-item').allTextContents(),before)
      assert.equal(await follow.count(),0)
    }
    await send('fotocpy a4 20 lembar')
    if(await follow.getByRole('button',{name:'Lewati',exact:true}).count())await follow.getByRole('button',{name:'Lewati',exact:true}).click()
    await follow.getByText('Satu sisi atau dua sisi?',{exact:true}).waitFor()
    await follow.getByRole('button',{name:'Satu sisi',exact:true}).click()
    await count(2)
    await send('bayar 20rb transfer')
    await waitMessage(/Uang diterima Rp\s*20\.000 \(Transfer\)/)
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)
    assert.equal(overflow,false)
    assert.deepEqual(errors,[])
    await panel.screenshot({path:`${folder}/messages-${width}-${theme}.png`})
    rows.push({width,theme,status:'PASS_BROWSER',invalidInitial:5,invalidCorrection:5,ambiguousFlow:'50 retained, service and side selected',typo:'fotocpy recognized',payment:'draft only, no save',existingPanelGeometryAndStyles:'unchanged',overflow,errors})
    await page.close()
  }
  await fs.writeFile(`${folder}/browser-results.json`,JSON.stringify(rows,null,2))
  console.log(JSON.stringify({result:'PASS_BROWSER',combinations:rows.length,rows}))
} finally {await browser.close()}
