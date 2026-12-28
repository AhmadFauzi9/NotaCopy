import type { ItemProposal } from './types'
import type { PriceSnapshot } from '../../../domain/models'
import { validInlineService } from '../../../domain/invoiceSession'
export interface ChatEntry {id:string;from:'user'|'app';text:string;divider?:boolean;form?:{proposal:ItemProposal;state:'pending'|'applied'|'cancelled';presentation?:'conversation'|'form';itemId?:string;editItemId?:string;name?:string;snapshot?:PriceSnapshot}}
export interface SmartSession {version:1;entries:ChatEntry[];focusedItemId?:string}
export const emptySmartSession=():SmartSession=>({version:1,entries:[]})
const optionalText=(value:unknown)=>value===undefined||typeof value==='string'
const validSnapshot=(value:unknown)=>{
  if(value===undefined)return true
  if(!value||typeof value!=='object')return false
  const s=value as Record<string,unknown>
  return ['singleSidedSheets','doubleSidedSheets','quantity','unitPrice','subtotal'].every(key=>typeof s[key]==='number'&&Number.isSafeInteger(s[key])&&(s[key] as number)>=0)&&typeof s.unit==='string'&&(s.duplexUnitPrice===undefined||typeof s.duplexUnitPrice==='number'&&Number.isSafeInteger(s.duplexUnitPrice)&&s.duplexUnitPrice>=0)
}
export function readSmartSession(value:unknown):SmartSession {
  if(!value||typeof value!=='object')return emptySmartSession()
  const s=value as Partial<SmartSession>
  if(s.version!==1||!Array.isArray(s.entries)||s.entries.length>40)return emptySmartSession()
  const valid=s.entries.every(e=>e&&typeof e.id==='string'&&typeof e.text==='string'&&e.text.length<=4000&&['user','app'].includes(e.from)&&(e.divider===undefined||typeof e.divider==='boolean')&&(!e.form||['pending','applied','cancelled'].includes(e.form.state)&&[e.form.itemId,e.form.editItemId,e.form.name].every(optionalText)&&validSnapshot(e.form.snapshot)&&e.form.proposal&&validInlineService(e.form.proposal.customService,e.form.proposal.serviceId)&&optionalText(e.form.proposal.freePriceConfirmation)&&optionalText(e.form.proposal.unconfirmedCopies)&&(e.form.presentation===undefined||['conversation','form'].includes(e.form.presentation))&&['source','serviceId','paperSize','single','double','pages','copies','side','manualSingle','manualDouble','manualUnit','quantity'].every(k=>typeof (e.form!.proposal as unknown as Record<string,unknown>)[k]==='string')&&['pages','sheets'].includes(e.form.proposal.mode)&&['','single','duplex','mixed'].includes(e.form.proposal.side)&&Array.isArray(e.form.proposal.candidates)&&e.form.proposal.candidates.every(id=>typeof id==='string')&&optionalText(e.form.proposal.issue)&&(e.form.proposal.itemNameSkipped===undefined||typeof e.form.proposal.itemNameSkipped==='boolean')&&optionalText(e.form.proposal.itemName)&&(e.form.proposal.itemName?.length??0)<=160))
  return valid?{version:1,entries:s.entries,...(typeof s.focusedItemId==='string'?{focusedItemId:s.focusedItemId}:{})}:emptySmartSession()
}
