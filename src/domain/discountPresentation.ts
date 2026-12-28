import type {Discount} from './models'

/** Nominal tersimpan tetap acuan; jangan menebak persen dari nota lama. */
export function savedDiscountInput(rule:Discount|undefined,amount:number,subtotal:number):Discount {
  if(rule?.type==='percent'&&Number.isSafeInteger(rule.value)&&rule.value>=0&&rule.value<=100&&Math.round(subtotal*rule.value/100)===amount)return{...rule}
  return{type:'amount',value:amount}
}

export function discountLabel(rule:Discount|undefined,amount:number,subtotal:number,label='Diskon') {
  const input=savedDiscountInput(rule,amount,subtotal)
  return input.type==='percent'?`${label} (${input.value.toLocaleString('id-ID')}%)`:label
}
