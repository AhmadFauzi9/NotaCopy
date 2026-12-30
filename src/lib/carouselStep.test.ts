import {describe,expect,it} from 'vitest'
import {adjacentCarouselOffset} from './carouselStep'

describe('langkah carousel per kartu',()=>{
 it('melewati tepat satu kartu walau beberapa kartu terlihat',()=>{
  expect(adjacentCarouselOffset(0,[0,162,324,486,648],500,1)).toBe(162)
  expect(adjacentCarouselOffset(162,[0,162,324,486,648],500,1)).toBe(324)
  expect(adjacentCarouselOffset(324,[0,162,324,486,648],500,-1)).toBe(162)
 })
 it('mengikuti kartu berbeda lebar dan posisi setelah swipe',()=>{
  expect(adjacentCarouselOffset(180,[0,120,310,570],600,1)).toBe(310)
  expect(adjacentCarouselOffset(180,[0,120,310,570],600,-1)).toBe(120)
 })
 it('membatasi langkah pada kedua ujung tanpa ruang kosong',()=>{
  expect(adjacentCarouselOffset(486,[0,162,324,486,648],500,1)).toBe(500)
  expect(adjacentCarouselOffset(500,[0,162,324,486,648],500,1)).toBe(500)
  expect(adjacentCarouselOffset(500,[0,162,324,486,648],500,-1)).toBe(486)
  expect(adjacentCarouselOffset(0,[0,162],0,-1)).toBe(0)
 })
 it('mengabaikan selisih subpixel di posisi awal kartu',()=>{
  expect(adjacentCarouselOffset(161.5,[0,162,324],400,1)).toBe(324)
  expect(adjacentCarouselOffset(162.5,[0,162,324],400,-1)).toBe(0)
 })
})
