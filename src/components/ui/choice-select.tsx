import { useId, useState, type CSSProperties, type AriaAttributes } from 'react'
import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { Check, ChevronDown, X } from 'lucide-react'
export interface ChoiceOption {value:string;label:string;description?:string;disabled?:boolean}

/** Dimensi kertas menjadi informasi sekunder, dengan nama dan nilai pilihan tetap. */
function ChoiceLabel({text}:{text:string}) {
 const parts=text.match(/^(.*?) (\u2014 (?:.*(?:mm|cm)|ukuran belum ditentukan|sesuai pengaturan))$/)
 return parts?<>{parts[1]} <span className="paper-option-dimensions">{parts[2]}</span></>:<>{text}</>
}

/** Pilihan aplikasi yang konsisten tanpa dialog select bawaan OS. */
export function ChoiceSelect({label,value,options,onValueChange,disabled=false,triggerId,triggerClassName,triggerStyle,describedBy,invalid,required}:{label:string;value:string;options:ChoiceOption[];onValueChange:(value:string)=>void;disabled?:boolean;triggerId?:string;triggerClassName?:string;triggerStyle?:CSSProperties;describedBy?:string;invalid?:AriaAttributes['aria-invalid'];required?:boolean}) {
 const [open,setOpen]=useState(false),id=useId()
 return <AlertDialog.Root open={open} onOpenChange={setOpen}>
  <AlertDialog.Trigger asChild><button type="button" id={triggerId} className={`choice-select-trigger ${triggerClassName??''}`} style={triggerStyle} role="combobox" aria-label={label} aria-expanded={open} aria-controls={id} aria-haspopup="listbox" aria-describedby={describedBy} aria-invalid={invalid} aria-required={required} disabled={disabled} onKeyDown={event=>{if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();setOpen(true)}}}><span><ChoiceLabel text={options.find(o=>o.value===value)?.label??'Pilih'}/></span><ChevronDown size={16} aria-hidden="true"/></button></AlertDialog.Trigger>
  <AlertDialog.Portal><AlertDialog.Overlay className="dialog-overlay choice-select-overlay"/><AlertDialog.Content className="dialog-content choice-select-dialog" onKeyDown={event=>{event.stopPropagation();if(event.key==='Escape'){event.preventDefault();setOpen(false)}}} onOpenAutoFocus={event=>{event.preventDefault();const list=document.getElementById(id);(list?.querySelector<HTMLButtonElement>('[role="option"][aria-selected="true"]:not(:disabled)')??list?.querySelector<HTMLButtonElement>('[role="option"]:not(:disabled)')??list?.closest('[role="alertdialog"]')?.querySelector<HTMLButtonElement>('[aria-label="Tutup pilihan"]'))?.focus()}}>
   <div className="choice-select-heading"><AlertDialog.Title>{label}</AlertDialog.Title><AlertDialog.Cancel asChild><button type="button" className="icon-button" aria-label="Tutup pilihan"><X size={18}/></button></AlertDialog.Cancel></div>
   <AlertDialog.Description className="sr-only">Pilih salah satu pilihan berikut.</AlertDialog.Description>
   <div id={id} role="listbox" aria-label={label} className="choice-select-options" onKeyDown={event=>{
    const buttons=[...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]:not(:disabled)')]
    const index=buttons.indexOf(document.activeElement as HTMLButtonElement)
    if(event.key.length===1&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&/\S/.test(event.key)){
     const ordered=[...buttons.slice(index+1),...buttons.slice(0,index+1)]
     const match=ordered.find(button=>button.textContent?.trim().toLocaleLowerCase('id-ID').startsWith(event.key.toLocaleLowerCase('id-ID')))
     if(match){event.preventDefault();match.focus()}
     return
    }
    if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return
    const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length
    event.preventDefault();buttons[next]?.focus()
   }}>{options.map(option=><button type="button" role="option" aria-selected={option.value===value} disabled={option.disabled} key={option.value} onClick={()=>{onValueChange(option.value);setOpen(false)}}><span><strong><ChoiceLabel text={option.label}/></strong>{option.description&&<small>{option.description}</small>}</span>{option.value===value&&<Check size={17} aria-hidden="true"/>}</button>)}{!options.length&&<p className="settings-help">Belum ada pilihan tersedia.</p>}</div>
  </AlertDialog.Content></AlertDialog.Portal>
 </AlertDialog.Root>
}
