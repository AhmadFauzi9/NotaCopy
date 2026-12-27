import { describe,expect,it } from 'vitest'
import { completePaperSizes,paperDimensions,paperDimensionsLabel,standardPaperSizes } from './paperSizes'
import { receiptPaperDimensions } from './receiptDocument'
import { parseSmartInput } from '../features/smart-input/domain/parser'
import { services } from '../repositories/mock/data'

describe('Ukuran kertas lengkap',()=>{
 it('menjaga ID, ukuran custom, nonaktif, favorit dan pilihan utama lama tanpa duplikat',()=>{
  const existing=[{id:'a4-user',name:'a4',active:false,favorite:false,default:false},{id:'local',name:'Ukuran toko',active:true,favorite:true,default:true}]
  const before=structuredClone(existing),completed=completePaperSizes(existing)
  expect(existing).toEqual(before)
  expect(completed.slice(0,2)).toEqual(before)
  expect(completed.filter(p=>p.name.toLowerCase()==='a4')).toHaveLength(1)
  expect(completed.filter(p=>p.default).map(p=>p.id)).toEqual(['local'])
  expect(completePaperSizes(completed)).toEqual(completed)
 })
 it('memakai A4 sebagai pilihan awal hanya untuk katalog baru dan ID tetap unik',()=>{
  const fresh=completePaperSizes([])
  expect(fresh.filter(p=>p.default).map(p=>p.name)).toEqual(['A4'])
  const completed=completePaperSizes([{id:'paper-standard-a6',name:'Custom toko',active:true,favorite:false,default:false}])
  expect(new Set(completed.map(p=>p.id)).size).toBe(completed.length)
  expect(completed.some(p=>p.default)).toBe(false)
 })
 it('membedakan ISO/JIS, F4/Folio dan orientasi Ledger tanpa mengubah Custom/Thermal',()=>{
  expect(paperDimensions('B5')).toEqual([176,250])
  expect(paperDimensions('B5 JIS')).toEqual([182,257])
  expect(paperDimensions('F4')).toEqual([210,330])
  expect(paperDimensions('Folio')).toEqual([215.9,330.2])
  expect(paperDimensions('Ledger')).toEqual([431.8,279.4])
  expect(paperDimensionsLabel('A4')).toBe('210 × 297 mm')
  expect(paperDimensionsLabel('Custom toko')).toBeUndefined()
  for(const p of standardPaperSizes)expect(receiptPaperDimensions(p.name)).toEqual([p.width,p.height])
  expect(receiptPaperDimensions('Custom',90,160)).toEqual([90,160])
  expect(receiptPaperDimensions('Thermal 58 mm')).toEqual([58,2000])
 })
 it.each(['A6','B5 JIS','10 x 14','Amplop #10'])('Smart Input mengenali %s tanpa menganggap angka ukuran sebagai jumlah',name=>{
  const catalog={services:[{...services[0]!,name:'Salin',code:'SALIN'}],paperSizes:completePaperSizes([])}
  const result=parseSmartInput(`Salin ${name}`,catalog)
  expect(result.type).toBe('items')
  if(result.type!=='items')return
  expect(result.items[0]!.paperSize).toBe(name)
  expect(result.items[0]!.quantity).toBe('')
  const filled=parseSmartInput(`Salin ${name} satu sisi 20 lembar`,catalog)
  if(filled.type!=='items')throw Error(JSON.stringify(filled))
  expect(filled.items[0]!.paperSize).toBe(name)
  expect(filled.items[0]!.single).toBe('20')
 })
})
