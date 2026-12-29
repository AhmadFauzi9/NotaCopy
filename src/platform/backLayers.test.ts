import {describe,it,expect,vi} from 'vitest'
import {registerBackLayer,dismissTopBackLayer} from './backLayers'
describe('Kembali modal',()=>{
 it('menutup satu lapisan teratas tanpa navigasi, kemudian lapisan sebelumnya',()=>{
  const route=vi.fn(),a=vi.fn(),b=vi.fn()
  const removeA=registerBackLayer(a),removeB=registerBackLayer(b)
  if(!dismissTopBackLayer())route()
  expect(b).toHaveBeenCalledOnce();expect(a).not.toHaveBeenCalled();expect(route).not.toHaveBeenCalled()
  removeB();expect(dismissTopBackLayer()).toBe(true);expect(a).toHaveBeenCalledOnce()
  removeA();expect(dismissTopBackLayer()).toBe(false)
 })
})
