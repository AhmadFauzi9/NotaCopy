import {describe,it,expect} from 'vitest'
import {availableCatalogServices} from './serviceAvailability'
import {createDefaultGoods} from './defaultGoods'
describe('katalog tanpa aktivasi manual',()=>{
 it('layanan lama nonaktif yang telah diberi harga langsung tersedia tanpa mengubah sumber',()=>{const source={...createDefaultGoods()[0]!,initialPriceFields:[],price:2000};expect(availableCatalogServices([source])[0]?.active).toBe(true);expect(source.active).toBe(false)})
 it('ATK belum diberi harga tetap tidak dipakai sebagai barang gratis',()=>{const source=createDefaultGoods()[0]!;expect(availableCatalogServices([source])[0]?.active).toBe(false)})
 it('Rp0 eksplisit dan layanan lama tanpa marker tetap tersedia',()=>{for(const initialPriceFields of [[],undefined])expect(availableCatalogServices([{...createDefaultGoods()[0]!,initialPriceFields,price:0}])[0]?.active).toBe(true)})
})
