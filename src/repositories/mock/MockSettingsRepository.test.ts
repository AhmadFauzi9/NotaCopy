import {afterEach,describe,expect,it,vi} from 'vitest'
import {MockSettingsRepository} from './MockSettingsRepository'
afterEach(()=>{vi.unstubAllGlobals()})
describe('preferensi tema browser',()=>{
 it('bertahan pada instance baru tanpa menyimpan profil atau data transaksi demo',()=>{
  const data=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>data.set(key,value)})
  const first=new MockSettingsRepository(),settings=first.load();first.save({...settings,businessProfile:{...settings.businessProfile,name:'Sementara'},preferences:{...settings.preferences,appearance:'Gelap'}})
  const reload=new MockSettingsRepository().load();expect(reload.preferences.appearance).toBe('Gelap');expect(reload.businessProfile.name).toBe(settings.businessProfile.name);expect([...data.keys()].sort()).toEqual(['notacopy-demo-paper-unit-v1','notacopy-demo-theme-v1'])
 })
 it('nilai tema tidak dikenal tidak diaktifkan',()=>{vi.stubGlobal('localStorage',{getItem:()=>'<invalid>'});expect(new MockSettingsRepository().load().preferences.appearance).toBe('Terang')})
})
