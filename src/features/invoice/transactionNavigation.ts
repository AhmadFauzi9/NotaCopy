import type {ReceivableGrouping} from '../payments/receivableView'
export type TransactionTab='all'|'piutang'|'paid'|'draft'|'trash'
export function transactionNavigation(params:URLSearchParams,state?:{filter?:string;tab?:string}|null):{tab:TransactionTab;grouping:ReceivableGrouping}{
 const requested=(params.get('tab')??params.get('filter')??params.get('status')??state?.tab??state?.filter??'all').toLocaleLowerCase('id-ID')
 const legacy=['unpaid','belum lunas','belum-lunas'].includes(requested)
 const tab:TransactionTab=legacy||['piutang','pembayaran','pembayaran & piutang'].includes(requested)?'piutang':['paid','lunas'].includes(requested)?'paid':requested==='draft'?'draft':['trash','sampah','tempat sampah'].includes(requested)?'trash':'all'
 return {tab,grouping:'customer'}
}
