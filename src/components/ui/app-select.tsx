import { useId, useImperativeHandle, useLayoutEffect, useRef, useState, type ComponentProps } from 'react'
import { ChoiceSelect } from './choice-select'
import { selectOptions } from './select-options'

type Props=Omit<ComponentProps<'select'>,'multiple'|'size'>&{choiceDescription?:string}

/** Tampilan selalu ChoiceSelect. Select tersembunyi hanya menjaga kontrak form/event lama. */
export function AppSelect({children,value,defaultValue,onChange,ref,id,className,style,title,choiceDescription,'aria-label':ariaLabel,...props}:Props) {
 const select=useRef<HTMLSelectElement>(null),root=useRef<HTMLSpanElement>(null),generatedId=useId()
 const options=selectOptions(children)
 const [uncontrolled,setUncontrolled]=useState(()=>String(defaultValue??options[0]?.value??''))
 const [label,setLabel]=useState(ariaLabel??title??'Pilihan')
 useImperativeHandle(ref,()=>select.current!,[])
 useLayoutEffect(()=>{
  const container=root.current?.closest('label')??(id?[...document.querySelectorAll('label')].find(label=>label.htmlFor===id):undefined)
  const caption=container?.querySelector(':scope > span')?.textContent?.trim()
  setLabel(ariaLabel??caption??title??'Pilihan')
 },[id,ariaLabel,title,children])
 const current=value!==undefined?String(value):uncontrolled
 return <span ref={root} className="app-select">
  <select {...props} id={generatedId+'-native'} ref={select} value={value!==undefined?value:uncontrolled} onChange={event=>{if(value===undefined)setUncontrolled(event.target.value);onChange?.(event)}} hidden aria-hidden="true" aria-label={undefined} aria-labelledby={undefined} tabIndex={-1} style={{display:'none'}}>{children}</select>
  <ChoiceSelect label={label} description={choiceDescription} value={current} options={options} disabled={props.disabled} triggerId={id??generatedId} triggerClassName={className} triggerStyle={style} describedBy={props['aria-describedby']} invalid={props['aria-invalid']} required={props.required} onValueChange={next=>{
   if(!select.current)return
   select.current.value=next
   select.current.dispatchEvent(new Event('change',{bubbles:true}))
  }}/>
 </span>
}
