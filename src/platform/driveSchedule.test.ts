import {afterEach,describe,expect,it,vi} from 'vitest'
import {startDriveScheduleTriggers,type DriveScheduleAdapter} from './driveSchedule'
import {createDriveSchedulePreview} from './driveSchedulePreview'
afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers()})
describe('Pemicu penjadwal Drive',()=>{
 it('status retry lama tidak membuat putaran RPC setiap detik',async()=>{
  vi.useFakeTimers();vi.setSystemTime(new Date('2026-12-29T10:00:00Z'))
  vi.stubGlobal('window',Object.assign(new EventTarget(),{setInterval,clearInterval,setTimeout,clearTimeout}));vi.stubGlobal('document',Object.assign(new EventTarget(),{visibilityState:'visible'}))
  const baseline=await createDriveSchedulePreview().status(),tick=vi.fn(async()=>({...baseline,config:{...baseline.config,enabled:true},status:'deferred',retryAt:Date.now()/1000-10}))
  const stop=startDriveScheduleTriggers({...createDriveSchedulePreview(),tick});await vi.advanceTimersByTimeAsync(10000);expect(tick).toHaveBeenCalledTimes(1);stop()
 })
 it('pulih pada tenggat backoff setelah online tanpa Muat Ulang riwayat',async()=>{
  vi.useFakeTimers();vi.setSystemTime(new Date('2026-12-29T10:00:00Z'))
  const win=new EventTarget();vi.stubGlobal('window',Object.assign(win,{setInterval,clearInterval,setTimeout,clearTimeout}));vi.stubGlobal('document',Object.assign(new EventTarget(),{visibilityState:'visible'}))
  const baseline=await createDriveSchedulePreview().status(),retryAt=Date.now()/1000+5
  let online=false
  const tick=vi.fn(async()=>({...baseline,config:{...baseline.config,enabled:true},status:online&&Date.now()/1000>=retryAt?'verified':'deferred',retryAt:online&&Date.now()/1000>=retryAt?undefined:retryAt}))
  const stop=startDriveScheduleTriggers({...createDriveSchedulePreview(),tick});await Promise.resolve()
  online=true;win.dispatchEvent(new Event('online'));await Promise.resolve();expect(tick).toHaveBeenCalledTimes(2)
  await vi.advanceTimersByTimeAsync(5200);expect(tick).toHaveBeenCalledTimes(3);expect((await tick.mock.results[2].value).status).toBe('verified')
  stop();await vi.advanceTimersByTimeAsync(120000);expect(tick).toHaveBeenCalledTimes(3)
 })
 it('memeriksa saat dibuka, timer, resume, online dan membersihkan listener',async()=>{
  vi.useFakeTimers();const win=new EventTarget(),doc=Object.assign(new EventTarget(),{visibilityState:'visible'})
  vi.stubGlobal('window',Object.assign(win,{setInterval,clearInterval}));vi.stubGlobal('document',doc)
  const adapter=createDriveSchedulePreview();const tick=vi.spyOn(adapter,'tick');const stop=startDriveScheduleTriggers(adapter)
  await vi.waitFor(()=>expect(tick).toHaveBeenCalledTimes(1));await vi.advanceTimersByTimeAsync(60_000);expect(tick).toHaveBeenCalledTimes(2)
  win.dispatchEvent(new Event('focus'));await Promise.resolve();expect(tick).toHaveBeenCalledTimes(3)
  doc.visibilityState='hidden';await vi.advanceTimersByTimeAsync(60_000);expect(tick).toHaveBeenCalledTimes(3)
  doc.visibilityState='visible';doc.dispatchEvent(new Event('visibilitychange'));await Promise.resolve();expect(tick).toHaveBeenCalledTimes(4)
  win.dispatchEvent(new Event('online'));await Promise.resolve();expect(tick).toHaveBeenCalledTimes(5)
  stop();win.dispatchEvent(new Event('focus'));await vi.advanceTimersByTimeAsync(60_000);expect(tick).toHaveBeenCalledTimes(5)
 })
 it('satu permintaan pada satu waktu dan kegagalan tidak menghentikan pemeriksaan berikutnya',async()=>{
  vi.useFakeTimers();const win=new EventTarget();vi.stubGlobal('window',Object.assign(win,{setInterval,clearInterval}));vi.stubGlobal('document',Object.assign(new EventTarget(),{visibilityState:'visible'}))
  let reject:((reason:Error)=>void)|undefined
  const tick=vi.fn(()=>new Promise<never>((_,r)=>{reject=r})),onError=vi.fn()
  const adapter={...createDriveSchedulePreview(),tick} satisfies DriveScheduleAdapter
  const stop=startDriveScheduleTriggers(adapter,onError);win.dispatchEvent(new Event('focus'));await vi.advanceTimersByTimeAsync(60_000);expect(tick).toHaveBeenCalledTimes(1)
  reject?.(new Error('offline'));await Promise.resolve();expect(onError).toHaveBeenCalledTimes(1)
  win.dispatchEvent(new Event('online'));expect(tick).toHaveBeenCalledTimes(2);stop();reject?.(new Error('offline'));await Promise.resolve()
 })
})
