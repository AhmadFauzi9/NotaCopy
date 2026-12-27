import {describe,it,expect,vi} from 'vitest'
import {registerWindowCloseGuard} from './windowCloseGuard'

const setup=async(confirm:()=>Promise<boolean>)=>{
 let handler:(event:{preventDefault():void})=>void=()=>{}
 const unlisten=vi.fn(),close=vi.fn(async()=>{}),error=vi.fn()
 const cleanup=await registerWindowCloseGuard({onCloseRequested:async listener=>{handler=listener;return unlisten},close},confirm,error)
 const request=()=>{const event={preventDefault:vi.fn()};handler(event);return event}
 return{request,cleanup,close,error,unlisten}
}
describe('Modal tutup jendela native',()=>{
 it('Batal mempertahankan jendela',async()=>{
  const state=await setup(async()=>false)
  expect(state.request().preventDefault).toHaveBeenCalledOnce()
  await Promise.resolve();await Promise.resolve()
  expect(state.close).not.toHaveBeenCalled()
  expect(state.error).not.toHaveBeenCalled()
 })
 it('menunggu persetujuan dan penyimpanan sebelum menutup; event berikutnya diizinkan',async()=>{
  let resolve!:(value:boolean)=>void
  const confirm=vi.fn(()=>new Promise<boolean>(done=>{resolve=done}))
  const state=await setup(confirm)
  state.request();state.request()
  expect(confirm).toHaveBeenCalledOnce();expect(state.close).not.toHaveBeenCalled()
  resolve(true)
  await vi.waitFor(()=>expect(state.close).toHaveBeenCalledOnce())
  expect(state.request().preventDefault).not.toHaveBeenCalled()
 })
 it('kegagalan penyimpanan mencegah penutupan',async()=>{
  const failure=new Error('QA save failure'),state=await setup(async()=>{throw failure})
  state.request()
  await vi.waitFor(()=>expect(state.error).toHaveBeenCalledWith(failure))
  expect(state.close).not.toHaveBeenCalled()
 })
 it('cleanup mencegah konfirmasi lama menutup jendela',async()=>{
  let resolve!:(value:boolean)=>void
  const state=await setup(()=>new Promise<boolean>(done=>{resolve=done}))
  state.request();state.cleanup();resolve(true)
  await Promise.resolve();await Promise.resolve()
  expect(state.unlisten).toHaveBeenCalledOnce();expect(state.close).not.toHaveBeenCalled()
 })
})
