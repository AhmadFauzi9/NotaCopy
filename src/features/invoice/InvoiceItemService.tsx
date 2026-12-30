import {useEffect,useRef,useState} from 'react'
import {AppSelect} from '../../components/ui/app-select'
import type {Service} from '../../domain/models'
import './invoice-item-service.css'

/** Kartu sudah memilih layanan. Pemilihan ulang hanya untuk koreksi yang disengaja. */
export function InvoiceItemService({service,services,index,custom=false,onChange}:{service:Service;services:Service[];index:number;custom?:boolean;onChange:(serviceId:string)=>void}){
 const [changing,setChanging]=useState(false)
 const root=useRef<HTMLDivElement>(null)
 const changeButton=useRef<HTMLButtonElement>(null)
 const available=services.filter(entry=>entry.active)
 const close=()=>{setChanging(false);requestAnimationFrame(()=>changeButton.current?.focus({preventScroll:true}))}
 useEffect(()=>{if(changing)root.current?.querySelector<HTMLElement>('[role="combobox"]')?.focus({preventScroll:true})},[changing])
 return <div className="invoice-item-service" ref={root}>
  {changing?<><label className="field"><span>Layanan pengganti</span><AppSelect aria-label={`Layanan pengganti item ${index}`} value={service.id} onChange={event=>{onChange(event.target.value);close()}}>{(custom||!available.some(entry=>entry.id===service.id))&&<option value={service.id}>{service.name}{custom?' (sekali saja)':' (nonaktif)'}</option>}{available.filter(entry=>!custom||entry.id!==service.id).map(entry=><option key={entry.id} value={entry.id}>{entry.name} ({entry.code})</option>)}</AppSelect></label><button data-action="neutral" type="button" className="text-action invoice-service-change" onClick={close}>Batal ganti layanan</button></>:<><span className="invoice-service-caption">Layanan dipilih</span><div className="invoice-item-service-selected"><div><strong>{service.name}</strong><small>{service.code}{custom?' (sekali saja)':''}</small></div><button data-action="neutral" type="button" ref={changeButton} className="text-action invoice-service-change" aria-label={`Ganti layanan item ${index}`} aria-expanded={false} onClick={()=>setChanging(true)}>Ganti layanan</button></div></>}
 </div>
}
