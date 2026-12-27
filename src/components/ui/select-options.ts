import { Children, isValidElement, type ReactNode } from 'react'
import type { ChoiceOption } from './choice-select'

function textOf(children:ReactNode):string {
 return Children.toArray(children).map(child=>isValidElement<{children?:ReactNode}>(child)?textOf(child.props.children):typeof child==='string'||typeof child==='number'?String(child):'').join('')
}

/** Satu adapter untuk option statis, map, fragment, dan optgroup yang sudah ada. */
export function selectOptions(children:ReactNode,group?:string,disabled=false):ChoiceOption[] {
 return Children.toArray(children).flatMap(child=>{
  if(!isValidElement<{value?:string|number;label?:string;disabled?:boolean;children?:ReactNode}>(child))return []
  if(child.type==='option'){
   const text=textOf(child.props.children)
   return [{value:String(child.props.value??text),label:child.props.label??text,description:group,disabled:disabled||child.props.disabled}]
  }
  return selectOptions(child.props.children,child.type==='optgroup'?child.props.label:group,disabled||child.props.disabled)
 })
}
