import {chromium} from 'playwright'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const dir='artifacts/piutang-customer-only';await mkdir(dir+'/before',{recursive:true})
const files=['src/features/payments/PaymentsPage.tsx','src/features/invoice/TransactionWorkspace.tsx','src/styles/receivable-cards.css','src/features/orders/OrdersPage.tsx','src/styles/orders-layout.css','src/features/payments/PaymentGroupDialog.tsx','src/repositories/mock/data.ts']
const hash=Object.fromEntries(await Promise.all(files.map(async f=>[f,createHash('sha256').update(await readFile(f)).digest('hex')])));await writeFile(dir+'/hash-before.json',JSON.stringify(hash,null,2))
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true}),results=[]
try{for(const width of [320,399,768,1440])for(const theme of ['light','dark']){
 const p=await b.newPage({viewport:{width,height:1000}});await p.addInitScript(t=>localStorage.setItem('notacopy-demo-theme-v1',t==='dark'?'Gelap':'Terang'),theme);await p.goto('http://localhost:5173/transaksi?tab=piutang');await p.locator('.receivable-card').first().waitFor()
 const styles=await p.locator('.receivable-card').first().evaluate(e=>Object.fromEntries(['.transaction-identity','h3','.receivable-action-row button','[data-receivable-amount]'].map(s=>{const n=e.querySelector(s),c=getComputedStyle(n);return[s,{font:c.font,color:c.color,bg:c.backgroundColor,padding:c.padding,border:c.border,radius:c.borderRadius,gap:c.gap}]})))
 await p.screenshot({path:`${dir}/before/${theme}-${width}.png`,fullPage:true});results.push({width,theme,styles});await p.close()
}await writeFile(dir+'/before/styles.json',JSON.stringify(results,null,2))}finally{await b.close()}
