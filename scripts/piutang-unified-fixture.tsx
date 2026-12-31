import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route} from 'react-router-dom'
import {DemoProvider} from '../src/state/DemoProvider'
import {AppShell} from '../src/components/layout/AppShell'
import {AppDialogHost} from '../src/components/ui/AppDialogHost'
import {MockTransactionRepository} from '../src/repositories/mock/MockTransactionRepository'
import {MockSettingsRepository} from '../src/repositories/mock/MockSettingsRepository'
import {TransactionWorkspace,LegacyPaymentsRoute} from '../src/features/invoice/TransactionWorkspace'
import {OrdersPage} from '../src/features/orders/OrdersPage'
import {InvoiceBuilder} from '../src/features/invoice/InvoiceBuilder'
import type {Transaction,Customer} from '../src/domain/models'
const note=(id:string,customerId:string,amount:number,payment=0,status:Transaction['status']='Menunggu'):Transaction=>({id,customerId,customer:customerId==='a'||customerId==='b'?'Budi Santoso':'Citra QA',date:'2026-12-30T10:00:00Z',status,discount:0,items:[{id:'i-'+id,name:'Fotocopy A4',quantity:1,price:amount,paperSize:'A4'}],payments:payment?[{id:'p-'+id,amount:payment,method:'Tunai',date:'2026-12-30T10:01:00Z'}]:[]})
export function mount(){
 const repo=new MockTransactionRepository()
 const rows=[note('QA-A1','a',100000,30000),note('QA-A2','a',50000),note('QA-A3','a',40000,40000),note('QA-B1','b',25000),note('QA-C1','c',20000,5000),{...note('QA-DRAFT','a',900000),draft:true},note('QA-CANCEL','a',900000,0,'Dibatalkan'),{...note('QA-TRASH','a',900000),deletedAt:'2026-12-30'}]
 const customers:Customer[]=[{id:'a',name:'Budi Santoso',kind:'Pelanggan',active:true},{id:'b',name:'Budi Santoso',kind:'Pelanggan',active:true},{id:'c',name:'Citra QA',kind:'Pelanggan',active:true}]
 Object.assign(repo,{transactions:rows,customerList:customers})
 const stats={payments:0,cancellations:0},add=repo.addPayment.bind(repo),cancel=repo.cancelPayment.bind(repo)
 repo.addPayment=async request=>{stats.payments++;await new Promise(resolve=>setTimeout(resolve,120));return add(request)}
 repo.cancelPayment=async request=>{stats.cancellations++;return cancel(request)}
 Object.assign(window,{__piutangQA:{list:()=>repo.list(),stats}})
 document.getElementById('root')!.style.display='none'
 const host=document.createElement('div');host.id='piutang-qa';document.body.append(host)
 createRoot(host).render(<DemoProvider repository={repo} settingsRepository={new MockSettingsRepository()}><BrowserRouter><Routes><Route element={<AppShell/>}><Route path='/transaksi' element={<TransactionWorkspace/>}/><Route path='/pembayaran' element={<LegacyPaymentsRoute/>}/><Route path='/pesanan' element={<OrdersPage/>}/><Route path='/buat-nota' element={<InvoiceBuilder/>}/></Route></Routes><AppDialogHost/></BrowserRouter></DemoProvider>)
}
