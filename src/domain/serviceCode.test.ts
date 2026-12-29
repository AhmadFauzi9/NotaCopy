import {describe,expect,it} from 'vitest'
import {defaultServiceCode,uniqueServiceCode} from './serviceCode'
import {services,paperSizes} from '../repositories/mock/data'
import {parseItem} from '../features/smart-input/domain/parser'
describe('Kode layanan default FC / PR / BW / C',()=>{
 it.each([
  ['copy','Fotocopy A4','FC-A4'],['copy','Fotocopy hitam putih A4','FC-BW-A4'],
  ['print','Print hitam putih A4','PR-BW-A4'],['print','Print warna A4','PR-C-A4'],
  ['print','Print B5 JIS','PR-B5-JIS'],['print','Print','PR'],['copy','Fotocopy','FC'],
 ] as const)('membentuk %s %s menjadi %s',(kind,name,expected)=>{
  expect(defaultServiceCode({kind,name},['A4','B5','B5 JIS'])).toBe(expected)
 })
 it('menghindari tabrakan tanpa mengganti kode tersimpan',()=>{
  const catalog=[{code:'PR-C-A4'},{code:'pr-c-a4-2'},{code:'PR-W-A4'},{code:'KODE-SAYA'}]
  const before=structuredClone(catalog)
  expect(uniqueServiceCode('PR-C-A4',catalog)).toBe('PR-C-A4-3')
  expect(catalog).toEqual(before)
 })
 it.each([['FC-A4','copy'],['PR-BW-A4','print'],['PR-C-A4','color']])('Smart Input mengenali %s',(code,id)=>{
  const p=parseItem(`${code} 3 lembar satu sisi`,{services,paperSizes})
  expect(p.serviceId).toBe(id);expect(p.quantity).toBe('3');expect(p.side).toBe('single')
 })
 it.each([['PR-W-A4','color'],['PR-HB-A4','print']])('Smart Input tetap mengenali kode lama %s',(code,id)=>{
  const legacy=services.map(s=>s.id===id?{...s,code}:s)
  expect(parseItem(`${code} 3 lembar satu sisi`,{services:legacy,paperSizes}).serviceId).toBe(id)
 })
})
