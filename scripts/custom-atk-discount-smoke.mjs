import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs'
const folder='src-tauri/target/custom-atk-2027-01-01',browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 const page=await browser.newPage({viewport:{width:399,height:1000}})
 await page.goto((process.env.NOTACOPY_QA_URL||'http://localhost:5173')+'/buat-nota')
 await page.getByRole('button',{name:'Custom / ATK',exact:true}).click()
 const form=page.getByRole('dialog',{name:'Item custom dan ATK',exact:true})
 await form.getByRole('textbox',{name:'Nama barang / jasa',exact:true}).fill('Pulpen diskon QA')
 await form.getByRole('spinbutton',{name:'Jumlah item custom',exact:true}).fill('5')
 await form.getByRole('spinbutton',{name:'Harga item custom',exact:true}).fill('2000')
 await form.getByRole('button',{name:'Tambah ke nota',exact:true}).click();await form.waitFor({state:'detached'})
 await page.getByRole('button',{name:'Ubah item 1',exact:true}).click()
 const item=page.locator('.invoice-item').first()
 await item.locator('details.item-discount > summary').click()
 await item.getByRole('combobox',{name:'Jenis diskon',exact:true}).click();await page.getByRole('option',{name:'Persentase',exact:true}).click()
 await item.getByRole('spinbutton',{name:'Nilai',exact:true}).fill('10')
 await page.getByRole('button',{name:'Bayar / Simpan',exact:true}).filter({visible:true}).click()
 await page.getByRole('textbox',{name:'Nama pelanggan',exact:true}).fill('Diskon ATK QA')
 await page.getByRole('button',{name:'Preview Nota',exact:true}).click()
 const preview=page.getByRole('dialog',{name:'Preview nota',exact:true}),row=preview.locator('.receipt-row').first()
 assert.match(await row.locator('.receipt-line-thermal strong,.receipt-amount').first().innerText(),/10\.000/)
 assert.match(await row.locator('.receipt-item-discount').innerText(),/1\.000/)
 assert.match(await preview.innerText(),/9\.000/)
 const event=page.waitForEvent('download');await preview.getByRole('button',{name:'Simpan PDF',exact:true}).click();const download=await event;await download.saveAs(`${folder}/custom-item-discount.pdf`)
 const pdf=await getDocument({data:new Uint8Array(await fs.readFile(`${folder}/custom-item-discount.pdf`))}).promise
 let text='';for(let n=1;n<=pdf.numPages;n++)text+=(await(await pdf.getPage(n)).getTextContent()).items.map(i=>i.str??'').join(' ')+'\n'
 const normalized=text.replace(/\s+/g,' ');for(const value of ['Pulpen diskon QA','10.000','1.000','9.000'])assert(normalized.includes(value),value)
 await fs.writeFile(`${folder}/discount-pdf-text.txt`,text);await pdf.destroy()
 const result={status:'PASS_BROWSER',pdfParsedOnHost:true,gross:10000,itemDiscount:1000,total:9000,discountAppliedOnce:true,nativePrint:false}
 await fs.writeFile(`${folder}/discount-results.json`,JSON.stringify(result,null,2));console.log(JSON.stringify(result))
}finally{await browser.close()}
