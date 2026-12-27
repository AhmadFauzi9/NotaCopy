import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const folder='docs/testing/workflow-v21'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 const page=await browser.newPage({viewport:{width:399,height:844}})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:5233/buat-nota')
 await page.getByText('Lihat semua layanan',{exact:true}).click()
 await page.locator('.service-choice').filter({hasText:'Layanan custom'}).click()
 await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).first().click()
 const modal=page.getByRole('alertdialog',{name:'Tarif belum diatur',exact:true})
 await modal.waitFor();await modal.getByRole('button',{name:'Batal',exact:true}).click()
 assert.equal(await page.getByRole('dialog',{name:'Pembayaran',exact:true}).count(),0)
 await page.getByRole('button',{name:'Simpan Draft',exact:true}).first().click()
 await modal.getByRole('button',{name:'Ya, layanan gratis',exact:true}).click()
 await page.waitForURL('**/transaksi')
 await page.goto('http://127.0.0.1:5233/kalkulator')
 await page.getByLabel('Jenis kalkulator',{exact:true}).selectOption('unit')
 await page.getByLabel('Layanan',{exact:true}).selectOption('custom')
 await page.getByRole('button',{name:'Buat Nota dari hasil ini',exact:true}).click()
 await modal.waitFor();await modal.getByRole('button',{name:'Batal',exact:true}).click();assert.match(page.url(),/kalkulator/)
 await page.getByRole('button',{name:'Buat Nota dari hasil ini',exact:true}).click()
 await modal.getByRole('button',{name:'Ya, layanan gratis',exact:true}).click();await page.waitForURL('**/buat-nota')
 await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).first().click();await page.getByRole('dialog',{name:'Pembayaran',exact:true}).waitFor()
 assert.equal(await modal.count(),0,'Konfirmasi dari kalkulator harus diteruskan tanpa ditanya ulang')
 await page.screenshot({path:folder+'/browser-free-confirmed-checkout.png'})
 assert.deepEqual(errors,[])
 await fs.writeFile(folder+'/pricing-readiness-result.json',JSON.stringify({manualZeroRequiresExplicitConfirmation:true,cancelPreservesEditor:true,confirmedZeroDraft:true,calculatorZeroRequiresConfirmation:true,handoffRetainsFreeConfirmation:true},null,2))
 console.log('PASS manual/calculator zero price confirmation and handoff')
}finally{await browser.close()}
