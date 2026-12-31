import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route} from 'react-router-dom'
import {DemoProvider} from '../src/state/DemoProvider'
import {AppShell} from '../src/components/layout/AppShell'
import {AppDialogHost} from '../src/components/ui/AppDialogHost'
import {FeedbackHost} from '../src/components/ui/FeedbackHost'
import {MockTransactionRepository} from '../src/repositories/mock/MockTransactionRepository'
import {MockSettingsRepository} from '../src/repositories/mock/MockSettingsRepository'
import {OrdersPage} from '../src/features/orders/OrdersPage'
import {InvoiceBuilder} from '../src/features/invoice/InvoiceBuilder'
import type {Transaction} from '../src/domain/models'
const note=(id:string,status:Transaction['status']='Menunggu',patch:Partial<Transaction>={}):Transaction=>({id,customer:'Pelanggan '+id,date:'2026-12-30T08:00:00Z',status,discount:0,items:[{name:'Fotocopy A4',quantity:1,price:10000}],payments:[],history:[{id:'legacy-'+id,type:'dibuat',date:'2026-12-30T08:00:00Z',description:'Riwayat asli fixture'}],...patch})
export function mount(){
 const repo=new MockTransactionRepository(),settingsRepository=new MockSettingsRepository()
 Object.assign(repo,{transactions:[note('O-PIN','Menunggu',{pinned:true}),note('O-LATE','Menunggu',{deadline:'2026-12-20T08:00:00Z'}),note('O-NEAR','Dalam proses',{deadline:'2027-01-01T08:00:00Z'}),note('O-OLD','Menunggu',{date:'2026-12-01T08:00:00Z'}),note('O-PARTIAL','Dalam proses',{payments:[{id:'dp',amount:3000,method:'Tunai',date:'2026-12-30T08:00:00Z'}]}),note('O-PAID','Menunggu',{payments:[{id:'paid',amount:10000,method:'Transfer',date:'2026-12-30T08:00:00Z'}]}),note('O-READY','Selesai'),note('O-TAKEN','Sudah diambil'),note('O-CANCEL','Dibatalkan',{cancellationReason:'Arsip salah nota'}),note('O-DRAFT','Menunggu',{draft:true}),note('O-TRASH','Menunggu',{deletedAt:'2026-12-30'})]})
 const stats={saves:0,payments:0},save=repo.save.bind(repo),add=repo.addPayment.bind(repo),control={failNext:false,pauseNext:false,release:()=>{}}
 Object.assign(repo,{save:async(t:Transaction)=>{stats.saves++;if(control.pauseNext){control.pauseNext=false;await new Promise<void>(resolve=>{control.release=resolve})}await new Promise(resolve=>setTimeout(resolve,100));if(control.failNext){control.failNext=false;throw new Error('Gagal simpan uji')}return save(t)}})
 repo.addPayment=async request=>{stats.payments++;await new Promise(resolve=>setTimeout(resolve,100));return add(request)}
 Object.assign(window,{__ordersQA:{list:()=>repo.list(),stats,control}})
 createRoot(document.getElementById('root')!).render(<DemoProvider repository={repo} settingsRepository={settingsRepository}><BrowserRouter><Routes><Route element={<AppShell/>}><Route path='/pesanan' element={<OrdersPage/>}/><Route path='/buat-nota' element={<InvoiceBuilder/>}/></Route></Routes><AppDialogHost/><FeedbackHost/></BrowserRouter></DemoProvider>)
}
