import {beforeEach,describe,expect,it,vi} from 'vitest'
vi.mock('@tauri-apps/api/core',()=>({invoke:vi.fn(),isTauri:vi.fn()}))
import {invoke,isTauri} from '@tauri-apps/api/core'
import {getPrintPreferences,setPrintPreferences,listWindowsPrinters,printWindowsReceipt} from './windowsPrinter'
import {defaultSettings} from '../domain/defaultSettings'
beforeEach(()=>{vi.clearAllMocks()})
describe('adapter printer Windows',()=>{
 it('membaca daftar driver melalui command native',async()=>{vi.mocked(invoke).mockResolvedValue([{name:'Printer QA',isDefault:true}]);expect(await listWindowsPrinters()).toEqual([{name:'Printer QA',isDefault:true}]);expect(invoke).toHaveBeenCalledWith('list_windows_printers')})
 it('meneruskan nama persis termasuk default tanpa mengganti konfigurasi OS',async()=>{vi.mocked(isTauri).mockReturnValue(true);await printWindowsReceipt('Printer QA');expect(invoke).toHaveBeenCalledWith('print_windows_receipt',{printerName:'Printer QA'});await printWindowsReceipt('');expect(invoke).toHaveBeenLastCalledWith('print_windows_receipt',{printerName:''})})
 it('gagal native diteruskan tanpa cetak ulang atau fallback diam-diam',async()=>{vi.mocked(isTauri).mockReturnValue(true);vi.mocked(invoke).mockRejectedValueOnce(new Error('Printer offline'));await expect(printWindowsReceipt('QA')).rejects.toThrow('Printer offline');expect(invoke).toHaveBeenCalledTimes(1)})
 it('browser tidak mengirim print native dan preferensi mengikuti data tersimpan',async()=>{vi.mocked(isTauri).mockReturnValue(false);await expect(printWindowsReceipt('QA')).rejects.toThrow('aplikasi Windows');expect(invoke).not.toHaveBeenCalled();setPrintPreferences({...defaultSettings.preferences,printerName:'QA'});expect(getPrintPreferences()?.printerName).toBe('QA')})
})
