import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route} from 'react-router-dom'
import {DemoProvider} from '../src/state/DemoProvider'
import {AppShell} from '../src/components/layout/AppShell'
import {AppDialogHost} from '../src/components/ui/AppDialogHost'
import {FeedbackHost} from '../src/components/ui/FeedbackHost'
import {MockTransactionRepository} from '../src/repositories/mock/MockTransactionRepository'
import {MockSettingsRepository} from '../src/repositories/mock/MockSettingsRepository'
import {createInitialCatalog} from '../src/domain/initialCatalog'
import {ServicesPage} from '../src/features/services/ServicesPage'
import {CatalogPriceGate} from '../src/features/services/CatalogPriceGate'
import {InvoiceBuilder} from '../src/features/invoice/InvoiceBuilder'
import type {CatalogData} from '../src/repositories/CatalogRepository'
export function mount(){
 let catalog=createInitialCatalog();const settingsRepository=new MockSettingsRepository(),repo=new MockTransactionRepository()
 Object.assign(repo,{transactions:[]})
 const one=new URLSearchParams(location.search).has('one')
 if(one)catalog.services=catalog.services.map((s,i)=>({...s,active:i===0}))
 const repository={list:()=>structuredClone(catalog),save:(next:CatalogData)=>{catalog=structuredClone(next);return structuredClone(catalog)},reset:()=>{throw Error('Reset tidak dipakai uji')}}
 Object.assign(window,{__initialCatalogQA:{list:()=>structuredClone(catalog)}})
 createRoot(document.getElementById('root')!).render(<DemoProvider repository={repo} catalogRepository={repository} settingsRepository={settingsRepository}><BrowserRouter><Routes><Route element={<AppShell/>}><Route path="/buat-nota" element={<CatalogPriceGate><InvoiceBuilder/></CatalogPriceGate>}/><Route path="/layanan" element={<ServicesPage/>}/></Route></Routes><AppDialogHost/><FeedbackHost/></BrowserRouter></DemoProvider>)
}
