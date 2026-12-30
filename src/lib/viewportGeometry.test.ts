import {describe,expect,it} from 'vitest'
import {visibleViewport,viewportObstructions} from './viewportGeometry'

describe('ruang viewport bersama',()=>{
 it('mengukur navigasi normal dan bilah aksi yang ditumpuk',()=>{
  expect(viewportObstructions(800,visibleViewport(800),[{top:736,bottom:800},{top:640,bottom:736}],[{top:0,bottom:54}])).toEqual({top:54,bottom:640,bottomSpace:160,topSpace:54})
 })
 it('mengikuti navigasi tinggi/safe area tanpa offset 62px',()=>{
  expect(viewportObstructions(800,visibleViewport(800),[{top:696,bottom:800},{top:600,bottom:696}],[]).bottomSpace).toBe(200)
 })
 it('tidak menjumlahkan area dua bilah yang bertumpuk',()=>{
  expect(viewportObstructions(800,visibleViewport(800),[{top:696,bottom:800},{top:640,bottom:738}],[]).bottomSpace).toBe(160)
 })
 it('menyisakan area keyboard ketika hanya visual viewport berubah',()=>{
  const viewport=visibleViewport(800,{height:430,offsetTop:0})
  expect(viewportObstructions(800,viewport,[{top:736,bottom:800}],[])).toEqual({top:0,bottom:430,bottomSpace:370,topSpace:0})
 })
 it('tidak menghitung keyboard dua kali ketika native sudah mengubah ukuran WebView',()=>{
  expect(viewportObstructions(430,visibleViewport(430,{height:430,offsetTop:0}),[{top:366,bottom:430}],[]).bottomSpace).toBe(64)
 })
 it('mengikuti visual viewport bergeser dan mengabaikan header di luar layar',()=>{
  const viewport=visibleViewport(800,{height:400,offsetTop:100})
  expect(viewportObstructions(800,viewport,[],[{top:0,bottom:54}])).toEqual({top:100,bottom:500,topSpace:100,bottomSpace:300})
 })
 it('desktop tanpa bilah tidak mendapat ruang footer buatan',()=>{
  expect(viewportObstructions(900,visibleViewport(900),[],[]).bottomSpace).toBe(0)
 })
 it('mengabaikan bar tersembunyi/ukuran nol dan menangani ukuran viewport sementara nol',()=>{
  expect(viewportObstructions(800,visibleViewport(800),[{top:0,bottom:0},{top:810,bottom:850}],[]).bottomSpace).toBe(0)
  expect(visibleViewport(800,{height:0,offsetTop:0})).toEqual({top:0,bottom:800,height:800})
 })
})
