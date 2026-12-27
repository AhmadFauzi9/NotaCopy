import { describe, expect, it } from 'vitest'
import { confirmDialog, currentDialog, inputDialog, notifyDialog, resolveDialog } from './appDialog'

describe('Dialog aplikasi bersama', () => {
  it('konfirmasi dibatalkan tidak menyetujui tindakan', async () => {
    const result=confirmDialog('Hapus?', 'Periksa kembali.')
    resolveDialog(currentDialog()!.id,null)
    expect(await result).toBe(false)
  })
  it('antrian terpisah dan resolusi lama tidak menyetujui dialog berikutnya', async () => {
    const first=confirmDialog('Pertama',''),id=currentDialog()!.id
    const second=confirmDialog('Kedua','')
    resolveDialog(id,true)
    expect(await first).toBe(true)
    expect(currentDialog()?.title).toBe('Kedua')
    resolveDialog(id,true)
    expect(currentDialog()?.title).toBe('Kedua')
    resolveDialog(currentDialog()!.id,null)
    expect(await second).toBe(false)
  })
  it('input menerima nama dan pembatalan mengembalikan null', async () => {
    const added=inputDialog('Ukuran','Nama')
    resolveDialog(currentDialog()!.id,'Custom QA')
    expect(await added).toBe('Custom QA')
    const cancelled=inputDialog('Ukuran','Nama')
    resolveDialog(currentDialog()!.id,null)
    expect(await cancelled).toBeNull()
  })
  it('notifikasi dapat ditutup dan antrian kosong kembali', async () => {
    const result=notifyDialog('Informasi','Simpan PDF.')
    expect(currentDialog()?.mode).toBe('info')
    resolveDialog(currentDialog()!.id,true)
    await result
    expect(currentDialog()).toBeNull()
  })
})
