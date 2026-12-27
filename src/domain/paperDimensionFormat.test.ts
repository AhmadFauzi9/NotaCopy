import {describe,it,expect,vi,afterEach} from 'vitest'
import {paperDimensions,paperDimensionsLabel,paperOptionLabel} from './paperSizes'
import {MockSettingsRepository} from '../repositories/mock/MockSettingsRepository'

afterEach(()=>vi.unstubAllGlobals())
describe('Format ukuran kertas',()=>{
 it('mm/cm hanya mengubah label, dimensi dan identitas tetap',()=>{
  expect(paperDimensionsLabel('A4','mm')).toBe('210 × 297 mm')
  expect(paperDimensionsLabel('A4','cm')).toBe('21 × 29,7 cm')
  expect(paperDimensionsLabel('Letter','cm')).toBe('21,59 × 27,94 cm')
  expect(paperDimensions('A4')).toEqual([210,297])
  expect(paperOptionLabel('B5 JIS','cm')).toBe('B5 JIS — 18,2 × 25,7 cm')
 })
 it('thermal hanya mencantumkan lebar, custom memakai dimensi jika tersedia',()=>{
  expect(paperOptionLabel('Thermal 58 mm','cm')).toBe('Thermal 58 mm — lebar 5,8 cm')
  expect(paperOptionLabel('Custom','cm',[123,234])).toBe('Custom — 12,3 × 23,4 cm')
  expect(paperOptionLabel('Custom toko')).toBe('Custom toko — ukuran belum ditentukan')
 })
 it('preferensi format web bertahan pada repository baru dan nilai invalid diabaikan',()=>{
  const values=new Map<string,string>()
  vi.stubGlobal('localStorage',{getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>values.set(key,value)})
  const repo=new MockSettingsRepository(),settings=repo.load()
  repo.save({...settings,preferences:{...settings.preferences,paperDimensionUnit:'cm'}})
  expect(new MockSettingsRepository().load().preferences.paperDimensionUnit).toBe('cm')
  values.set('notacopy-demo-paper-unit-v1','inch')
  expect(new MockSettingsRepository().load().preferences.paperDimensionUnit).toBeUndefined()
 })
 it('save gagal dilaporkan bila storage tidak dapat menulis',()=>{
  vi.stubGlobal('localStorage',{getItem:()=>null,setItem:()=>{throw new Error('Storage penuh')}})
  const repo=new MockSettingsRepository()
  expect(()=>repo.save(repo.load())).toThrow('Storage penuh')
 })
})
