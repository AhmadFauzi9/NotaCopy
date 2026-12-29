import {describe,it,expect} from 'vitest'
import {createAndroidDrivePreview} from '../../platform/androidDrivePreview'
describe('Adapter pratinjau Android terisolasi',()=>{
 it('menghapus hanya file contoh pilihan dan tidak mengubah instance lain',async()=>{
  const adapter=createAndroidDrivePreview();await adapter.connect();await adapter.upload();await adapter.upload();const files=(await adapter.history()).files;expect(files[0]!.name).not.toBe(files[1]!.name);await adapter.remove(files[0]!.id);expect((await adapter.history()).files.map(f=>f.id)).toEqual([files[1]!.id])
 })
 it('hanya menyediakan data contoh, mempertahankan riwayat setelah putus akun, dan memisahkan instance',async()=>{
  const first=createAndroidDrivePreview(),second=createAndroidDrivePreview()
  expect((await first.status()).connected).toBe(false)
  await expect(first.upload()).rejects.toThrow('Hubungkan')
  await first.connect();await first.upload()
  expect((await first.history()).files).toHaveLength(1)
  await first.disconnect()
  expect((await first.status()).connected).toBe(false)
  await first.connect();expect((await first.history()).files).toHaveLength(1)
  expect((await second.status()).connected).toBe(false)
  await second.connect();expect((await second.history()).files).toHaveLength(0)
 })
})
