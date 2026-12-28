import {describe,it,expect} from 'vitest'
import {createAndroidDrivePreview} from '../../platform/androidDrivePreview'
describe('Adapter pratinjau Android terisolasi',()=>{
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
