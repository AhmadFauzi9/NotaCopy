import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
await mkdir('artifacts/business-category-reset',{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{for(const width of [320,399,768,1440]){
 const page=await browser.newPage({viewport:{width,height:1000},timezoneId:'Asia/Jakarta'}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(12000)
 await page.clock.setFixedTime(new Date('2026-12-31T05:00:00Z'))
 await page.goto('http://localhost:5173/pengaturan?bagian=profile')
 await page.getByRole('combobox',{name:'Kategori usaha',exact:true}).waitFor()
 assert.equal(await page.locator('.business-profile-identity-preview').count(),0)
 await page.getByRole('combobox',{name:'Kategori usaha',exact:true}).click();await page.getByRole('option',{name:'Percetakan',exact:true}).click();await page.getByRole('button',{name:'Simpan perubahan',exact:true}).click()
 await page.getByText('Profil usaha tersimpan.',{exact:true}).waitFor()
 assert.match(await page.locator('.sidebar .shop').textContent(),/Percetakan/)
 await page.screenshot({path:'artifacts/business-category-reset/profile-'+width+'.png',fullPage:true})
 const category=async name=>{const back=page.getByRole('button',{name:'Kembali ke pengaturan',exact:true});if(await back.isVisible())await back.click();await page.getByRole('navigation',{name:'Kategori pengaturan',exact:true}).getByRole('button',{name:new RegExp('^'+name)}).click()}
 await category('Desain nota')
 const reset=page.getByRole('combobox',{name:'Metode reset nomor',exact:true})
 assert.match(await reset.innerText(),/Berlanjut terus/)
 for(const [label,expected] of [['Harian','NC-20261231-00000001'],['Bulanan','NC-202612-00000001'],['Tahunan','NC-2026-00000001'],['Berlanjut terus','NC-00000001']]){
  await reset.click();await page.getByRole('option',{name:label,exact:true}).click()
  assert.equal(await page.locator('.receipt-numbering strong').innerText(),expected)
 }
 await reset.click();await page.getByRole('option',{name:'Bulanan',exact:true}).click();await page.getByRole('button',{name:'Simpan desain nota',exact:true}).click();await page.getByText('Desain nota tersimpan.',{exact:true}).waitFor()
 await category('Profil usaha');assert.match(await page.getByRole('combobox',{name:'Kategori usaha',exact:true}).innerText(),/Percetakan/)
 await page.getByRole('textbox',{name:'Nama usaha',exact:true}).fill('Percetakan QA');await page.getByRole('button',{name:'Simpan perubahan',exact:true}).click();await page.getByText('Profil usaha tersimpan.',{exact:true}).waitFor()
 await category('Desain nota');assert.match(await reset.innerText(),/Bulanan/)
 await page.screenshot({path:'artifacts/business-category-reset/numbering-'+width+'.png',fullPage:true})
 const createNote=async(customer,expected)=>{
  await page.locator('a[href="/buat-nota"]').filter({visible:true}).first().click();await page.locator('.service-choice').first().click()
  await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).last().click()
  await page.getByRole('textbox',{name:'Nama pelanggan',exact:true}).fill(customer)
  await page.getByRole('button',{name:'Simpan tanpa Cetak',exact:true}).click();await page.getByRole('heading',{name:'Daftar Transaksi',exact:true}).waitFor()
  await page.getByRole('button',{name:customer,exact:true}).waitFor()
  const row=page.locator('.transaction-row').filter({has:page.getByRole('button',{name:customer,exact:true})})
  assert.match(await row.innerText(),new RegExp(expected));assert.equal(await row.count(),1)
 }
 await createNote('QA Desember '+width,'NC-202612-00000001')
 await page.clock.setFixedTime(new Date('2027-01-01T05:00:00Z'))
 await createNote('QA Januari '+width,'NC-202701-00000001')
 assert.equal(await page.locator('.transaction-row').filter({hasText:'NC-202612-00000001'}).count(),1)
 assert.equal(await page.locator('.transaction-row').filter({hasText:'NC-001028'}).count(),1,'Nota lama tidak diubah')
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[])
 await page.close();console.log('PASS category/reset',width,'category saved, summary removed, four methods/examples, owned fields preserved, month rollover and old notes intact')
}}finally{await browser.close()}
