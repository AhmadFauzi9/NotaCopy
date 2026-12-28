import {describe,it,expect} from 'vitest'
import {mergeRestoreRecords} from './restoreMerge'
describe('Pratinjau aturan pemulihan',()=>{
 it('mempertahankan nota/draft baru dan paket pembayaran sekarang; restore berulang tidak menggandakan',()=>{
  const current=[{id:'same',draft:false,total:1500,payments:[1000,500]},{id:'new-draft',draft:true,total:300,payments:[]}]
  const backup=[{id:'same',draft:false,total:1000,payments:[1000]},{id:'missing',draft:false,total:500,payments:[]}]
  const result=mergeRestoreRecords(current,backup)
  expect(result).toEqual([...current,backup[1]])
  expect(mergeRestoreRecords(result,backup)).toEqual(result)
  result[0]!.payments.push(100)
  expect(current[0]!.payments).toEqual([1000,500])
 })
})
