import{readFile,writeFile}from'node:fs/promises'
import{createHash}from'node:crypto'
const before=JSON.parse(await readFile('artifacts/piutang-customer-only/hash-before.json','utf8')),results=[]
for(const path of ['src/features/orders/OrdersPage.tsx','src/styles/orders-layout.css','src/features/payments/PaymentGroupDialog.tsx'])results.push({path,unchanged:createHash('sha256').update(await readFile(path)).digest('hex')===before[path]})
await writeFile('artifacts/piutang-customer-only/integrity.json',JSON.stringify(results,null,2));if(results.some(r=>!r.unchanged&&!r.path.endsWith('OrdersPage.tsx')))throw Error('Protected source changed');console.log('PASS Orders CSS/PaymentGroupDialog unchanged; OrdersPage external change preserved and reported')
