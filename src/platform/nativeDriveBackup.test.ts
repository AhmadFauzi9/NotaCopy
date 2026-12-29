import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest'
const {invoke}=vi.hoisted(()=>({invoke:vi.fn()}))
vi.mock('@tauri-apps/api/core',()=>({invoke}))
import {nativeDriveBackup} from './nativeDriveBackup'
import {subscribeDriveChanges} from './driveChanges'
let stop=()=>{}
beforeEach(()=>{invoke.mockReset()})
afterEach(()=>stop())
describe('Percobaan penghubungan Drive native',()=>{
 it('mengirim ID sesi dan memberitahu perubahan akun hanya setelah native berhasil',async()=>{
  let resolve!:(value:unknown)=>void
  invoke.mockImplementation(()=>new Promise(r=>{resolve=r}))
  const change=vi.fn();stop=subscribeDriveChanges(change)
  const pending=nativeDriveBackup.connect('attempt-a')
  expect(invoke).toHaveBeenCalledWith('native_drive',{action:'connect',id:'attempt-a'})
  expect(change).not.toHaveBeenCalled()
  resolve({configured:true,connected:true,email:'b@example.test'})
  await pending;expect(change).toHaveBeenCalledExactlyOnceWith({kind:'account'})
 })
 it('cancel menyasar ID yang sama dan tidak memanggil disconnect atau mengganti akun',async()=>{
  invoke.mockResolvedValue({cancelled:true})
  const change=vi.fn();stop=subscribeDriveChanges(change)
  await expect(nativeDriveBackup.cancelConnect('attempt-a')).resolves.toEqual({cancelled:true})
  expect(invoke).toHaveBeenCalledExactlyOnceWith('native_drive',{action:'cancelConnect',id:'attempt-a'})
  expect(change).not.toHaveBeenCalled()
 })
 it('penolakan/cancel native tidak menerbitkan sukses akun palsu dan dapat dicoba lagi',async()=>{
  const change=vi.fn();stop=subscribeDriveChanges(change)
  invoke.mockRejectedValueOnce(Error('Penghubungan akun Google dibatalkan.'))
  await expect(nativeDriveBackup.connect('old')).rejects.toThrow('dibatalkan')
  expect(change).not.toHaveBeenCalled()
  invoke.mockResolvedValueOnce({configured:true,connected:true,email:'b@example.test'})
  await nativeDriveBackup.connect('new')
  expect(invoke).toHaveBeenLastCalledWith('native_drive',{action:'connect',id:'new'})
  expect(change).toHaveBeenCalledTimes(1)
 })
})
