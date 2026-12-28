import {describe,it,expect} from 'vitest'
import type {PaperSize,Service} from '../../domain/models'
import {fresh,itemCalculation} from '../../domain/invoiceCalculation'
import {baseRateFromFirstTier,syncFirstTierRate,changeWholesaleRange,initialWholesaleRanges,newEditorService,serviceEditorPaper} from './serviceEditor'
const papers:PaperSize[]=[{id:'a4',name:'A4',default:true,active:true,favorite:true},{id:'f4',name:'F4',default:false,active:true,favorite:false}]
const base:Service={id:'copy',code:'FC',name:'Fotokopi',kind:'copy',unit:'lembar',category:'Fotokopi',price:0,duplexPrice:0,volumePricingEnabled:false,tiers:[],active:true}
describe('Editor layanan terpisah',()=>{
 it('perubahan tarif dasar hanya menyamakan sisi terkait pada rentang pertama',()=>{
  const tiers=[{minimumQuantity:1,maximumQuantity:100,price:250,duplexPrice:300},{minimumQuantity:101,maximumQuantity:null,price:200,duplexPrice:275}]
  const before=structuredClone(tiers)
  const next=syncFirstTierRate(tiers,'duplexPrice',350)
  expect(next[0]).toMatchObject({price:250,duplexPrice:350})
  expect(next[1]).toEqual(tiers[1]);expect(tiers).toEqual(before)
  expect(syncFirstTierRate([], 'price',250)).toEqual([])
 })
 it('simpan rentang pertama menyamakan tarif dasar termasuk nol eksplisit tanpa mengubah rentang lain',()=>{
  const tiers=[{minimumQuantity:1,maximumQuantity:100,price:0,duplexPrice:350},{minimumQuantity:101,maximumQuantity:null,price:200,duplexPrice:275}]
  expect(baseRateFromFirstTier({price:250,duplexPrice:300},tiers,true)).toEqual({price:0,duplexPrice:350,tiers})
  expect(baseRateFromFirstTier({price:250},[],false)).toEqual({price:250,duplexPrice:undefined,tiers:[]})
 })
 it('engine memakai hasil sinkronisasi pada satu sisi, dua sisi, grosir mati dan kuantitas di luar rentang',()=>{
  const tiers=[{minimumQuantity:1,maximumQuantity:100,price:250,duplexPrice:300}]
  const rate=baseRateFromFirstTier({price:250,duplexPrice:300},syncFirstTierRate(tiers,'duplexPrice',350),true)
  const service={...base,price:rate.price,duplexPrice:rate.duplexPrice,tiers:rate.tiers,volumePricingEnabled:true}
  const item={...fresh(service.id),mode:'sheets' as const,quantity:'0',doubleQuantity:'3'}
  expect(itemCalculation(item,[service])?.total).toBe(1050)
  expect(itemCalculation({...item,quantity:'3',doubleQuantity:'0'},[service])?.total).toBe(750)
  expect(itemCalculation(item,[{...service,volumePricingEnabled:false}])?.total).toBe(1050)
  expect(itemCalculation({...item,doubleQuantity:'101'},[service])?.total).toBe(35350)
 })
 it('mengisi hanya tarif awal dari tarif dasar dan menjaga rentang selanjutnya kosong',()=>{
  const tiers=initialWholesaleRanges(true,330,400)
  expect(tiers[0]).toMatchObject({price:330,duplexPrice:400})
  expect(tiers.slice(1).every(t=>Number.isNaN(t.price)&&Number.isNaN(t.duplexPrice))).toBe(true)
  expect(Number.isNaN(initialWholesaleRanges(true,0,0)[0]!.price)).toBe(true)
 })
 it('batas akhir mengisi awal berikutnya tanpa mengubah harga atau batas akhir lain',()=>{
  const original=initialWholesaleRanges(true,330,400),next=changeWholesaleRange(original,0,{maximumQuantity:99})
  expect(next[1]!.minimumQuantity).toBe(100)
  expect(next[1]!.maximumQuantity).toBe(500)
  expect(Number.isNaN(next[1]!.price)).toBe(true)
  expect(original[1]!.minimumQuantity).toBe(101)
  expect(changeWholesaleRange(next,1,{maximumQuantity:499})[2]!.minimumQuantity).toBe(500)
  expect(changeWholesaleRange(next,0,{maximumQuantity:Number.NaN})[1]!.minimumQuantity).toBe(100)
 })
 it('template rentang baru kosong dan tidak menjadi tarif nol tersimpan',()=>{
  const tiers=initialWholesaleRanges(true)
  expect(tiers.map(t=>[t.minimumQuantity,t.maximumQuantity])).toEqual([[1,100],[101,500],[501,null]])
  expect(tiers.every(t=>Number.isNaN(t.price)&&Number.isNaN(t.duplexPrice))).toBe(true)
  const another=initialWholesaleRanges(false)
  tiers[0]!.price=330
  expect(Number.isNaN(another[0]!.price)).toBe(true)
  expect(another.every(t=>t.duplexPrice===undefined)).toBe(true)
 })
 it('ukuran tersimpan A4/F4 dipilih berdasarkan layanan masing-masing',()=>{
  expect(serviceEditorPaper({...base,paperPricing:{A4:{price:330,duplexPrice:380}}},papers)).toBe('A4')
  expect(serviceEditorPaper({...base,paperPricing:{F4:{price:500,duplexPrice:650}}},papers)).toBe('F4')
 })
 it('pilihan editor suatu layanan tidak mengubah tarif atau ukuran lainnya',()=>{
  const a4={...base,id:'a4',paperPricing:{A4:{price:330,duplexPrice:380}}},f4={...base,id:'f4',paperPricing:{F4:{price:500,duplexPrice:650}}},before=structuredClone([a4,f4])
  const selections={a4:'A4',f4:'F4'}
  expect(serviceEditorPaper(a4,papers,selections[a4.id as keyof typeof selections])).toBe('A4')
  expect(serviceEditorPaper(f4,papers,selections[f4.id as keyof typeof selections])).toBe('F4')
  expect([a4,f4]).toEqual(before)
 })
 it('ukuran layanan multi-kertas mempertahankan pilihan editor yang diketahui',()=>{
  expect(serviceEditorPaper({...base,paperPricing:{A4:{price:330},F4:{price:500}}},papers,'F4')).toBe('F4')
  expect(serviceEditorPaper(base,papers,'ukuran-hilang')).toBe('A4')
 })
 it('layanan baru mendukung dua sisi tanpa mengisi tarif contoh',()=>{
  const service=newEditorService([])
  expect(service).toMatchObject({kind:'copy',unit:'lembar',price:0,duplexPrice:0,tiers:[]})
  expect(serviceEditorPaper(service,papers)).toBe('A4')
  expect(newEditorService([]).id).not.toBe(service.id)
 })
 it('kode layanan baru tidak bertabrakan dengan kode yang sudah tersedia',()=>{
  const list=[{...base,code:'CUS-3'},{...base,id:'two',code:'CUS-4'}]
  expect(newEditorService(list).code).toBe('CUS-5')
 })
})
