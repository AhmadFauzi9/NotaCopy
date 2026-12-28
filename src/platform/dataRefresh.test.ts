import {it,expect} from 'vitest'
import {registerDataRefresh,refreshActivePanels} from './dataRefresh'
it('refresh menunggu panel aktif dan tidak memanggil panel yang sudah ditutup',async()=>{
 let completed=false,closedCalls=0
 const remove=registerDataRefresh(async()=>{await Promise.resolve();completed=true})
 const closed=registerDataRefresh(async()=>{closedCalls++});closed()
 try{await refreshActivePanels();expect(completed).toBe(true);expect(closedCalls).toBe(0)}finally{remove()}
})
it('kegagalan panel diteruskan agar UI tidak mengaku seluruh data berhasil diperbarui',async()=>{
 const remove=registerDataRefresh(async()=>{throw Error('Backup belum dapat dimuat')})
 try{await expect(refreshActivePanels()).rejects.toThrow('Backup belum dapat dimuat')}finally{remove()}
})
