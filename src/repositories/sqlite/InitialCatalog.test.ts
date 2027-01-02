import {describe,it,expect,vi,beforeEach} from 'vitest'
vi.mock('@tauri-apps/api/core',()=>({invoke:vi.fn()}))
import {invoke} from '@tauri-apps/api/core'
import {SqliteCatalogRepository} from './SqliteRepositories'
import {createInitialCatalog} from '../../domain/initialCatalog'
const command=vi.mocked(invoke)
beforeEach(()=>command.mockReset())
describe('katalog instalasi awal tanpa menimpa pengguna',()=>{
 it('catalognull memuat template tanpa menulis DB saat dibaca',async()=>{command.mockResolvedValue(null);const c=await new SqliteCatalogRepository().list();expect(c.services).toHaveLength(17);expect(command).toHaveBeenCalledTimes(1);expect(command).toHaveBeenCalledWith('load_catalog')})
 it('katalog lama mendapat ATK tanpa menimpa layanan lama atau menulis DB ketika dibaca',async()=>{for(const services of [[],[{...createInitialCatalog().services[0]!,price:777,initialPriceFields:undefined}]]){command.mockReset();command.mockResolvedValue({services,paperSizes:[]});const loaded=await new SqliteCatalogRepository().list();expect(loaded.services.slice(0,services.length)).toEqual(services);expect(loaded.services).toHaveLength(services.length+8);expect(command).toHaveBeenCalledTimes(1);expect(command).toHaveBeenCalledWith('load_catalog')}})
 it('katalog yang sudah diregistrasi tidak menghidupkan barang yang dihapus',async()=>{command.mockResolvedValue({services:[],paperSizes:[],defaultGoodsVersion:1});expect((await new SqliteCatalogRepository().list()).services).toEqual([]);expect(command).toHaveBeenCalledTimes(1)})
 it('metadata belumdiisi dibawa lewat save existing dan kembali setelah load',async()=>{const data=createInitialCatalog();command.mockResolvedValue(undefined);await new SqliteCatalogRepository().save(data);expect(command).toHaveBeenCalledWith('save_catalog',{catalog:data});command.mockResolvedValue(data);expect((await new SqliteCatalogRepository().list()).services).toEqual(data.services)})
})
