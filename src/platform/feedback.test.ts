import {beforeEach,describe,expect,it,vi,afterEach} from 'vitest'
import {consumeRestoreFeedback,dismissFeedback,feedback,feedbackSnapshot,pauseFeedback,rememberRestoreFeedback} from './feedback'
beforeEach(()=>{for(const item of feedbackSnapshot())dismissFeedback(item.id)})
afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers()})
describe('Feedback tindakan',()=>{
 it('mengganti proses dengan hasil pada notifikasi yang sama tanpa menggandakan pesan',()=>{
  const id=feedback.pending('Mengunggah','backup')
  expect(feedbackSnapshot()[0].expiresAt).toBeUndefined()
  feedback.success('Diperiksa dan tersimpan','backup');feedback.success('Diperiksa dan tersimpan','backup')
  expect(feedbackSnapshot()).toHaveLength(1)
  expect(feedbackSnapshot()[0]).toMatchObject({id,tone:'success',message:'Diperiksa dan tersimpan'})
  expect(feedbackSnapshot()[0].expiresAt).toBeGreaterThan(Date.now())
 })
 it('kegagalan mengganti proses tanpa pesan berhasil, tetap tampil sampai ditutup',()=>{
  feedback.pending('Menyimpan','save');feedback.error('Penyimpanan gagal','save')
  expect(feedbackSnapshot().map(item=>item.tone)).toEqual(['error'])
  expect(feedbackSnapshot()[0].expiresAt).toBeUndefined()
  dismissFeedback(feedbackSnapshot()[0].id);expect(feedbackSnapshot()).toEqual([])
 })
 it('membatasi tiga pesan dan menghentikan batas waktu saat dibaca',()=>{
  for(let i=0;i<5;i++)feedback.info(String(i))
  expect(feedbackSnapshot().map(item=>item.message)).toEqual(['2','3','4'])
  pauseFeedback(feedbackSnapshot()[2].id);expect(feedbackSnapshot()[2].expiresAt).toBeUndefined()
 })
 it('menampilkan hasil restore sekali setelah reload dan mengabaikan marker lama',()=>{
  const values=new Map<string,string>();vi.stubGlobal('sessionStorage',{setItem:(k:string,v:string)=>values.set(k,v),getItem:(k:string)=>values.get(k),removeItem:(k:string)=>values.delete(k)})
  vi.useFakeTimers();rememberRestoreFeedback();consumeRestoreFeedback();consumeRestoreFeedback()
  expect(feedbackSnapshot()).toHaveLength(1)
  expect(feedbackSnapshot()[0].tone).toBe('success')
  dismissFeedback(feedbackSnapshot()[0].id);rememberRestoreFeedback();vi.advanceTimersByTime(120001);consumeRestoreFeedback()
  expect(feedbackSnapshot()).toHaveLength(0)
 })
})
