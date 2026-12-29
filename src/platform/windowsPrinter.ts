import {invoke,isTauri} from '@tauri-apps/api/core'
import type {AppPreferences} from '../domain/models'
export type WindowsPrinter={name:string;isDefault:boolean}
let preferences:AppPreferences|undefined
export function setPrintPreferences(value:AppPreferences){preferences=value}
export function getPrintPreferences(){return preferences}
export async function listWindowsPrinters():Promise<WindowsPrinter[]>{return invoke('list_windows_printers')}
export async function printWindowsReceipt(printerName:string){
 if(!isTauri())throw new Error('Printer Windows hanya tersedia di aplikasi Windows.')
 return invoke('print_windows_receipt',{printerName})
}
