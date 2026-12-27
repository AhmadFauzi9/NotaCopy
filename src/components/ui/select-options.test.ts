import { createElement as h, Fragment } from 'react'
import {describe,it,expect} from 'vitest'
import {selectOptions} from './select-options'

describe('Adapter semua pilihan form',()=>{
 it('mempertahankan value terpisah dari label dan angka retention',()=>{
  expect(selectOptions([h('option',{value:'off',key:1},'Nonaktif'),h('option',{value:7,key:2},'7 cadangan')])).toEqual([{value:'off',label:'Nonaktif',description:undefined,disabled:undefined},{value:'7',label:'7 cadangan',description:undefined,disabled:undefined}])
 })
 it('membaca map, fragment dan pilihan kondisional tanpa kehilangan urutan',()=>{
  const options=selectOptions(h(Fragment,null,false,['A4','F4'].map(name=>h('option',{key:name},name)),h('option',{value:''},'Pilih')))
  expect(options.map(o=>[o.value,o.label])).toEqual([['A4','A4'],['F4','F4'],['','Pilih']])
 })
 it('mempertahankan disabled option dan group',()=>{
  expect(selectOptions(h('optgroup',{label:'Grup',disabled:true},h('option',{value:'a'},'A')))[0]).toEqual({value:'a',label:'A',description:'Grup',disabled:true})
  expect(selectOptions(h('option',{value:'x',disabled:true},'X'))[0]?.disabled).toBe(true)
 })
 it('menggabungkan teks label dinamis tanpa mengubah value',()=>{
  expect(selectOptions(h('option',{value:'A4'},'A4',' (bawaan)'))[0]).toMatchObject({value:'A4',label:'A4 (bawaan)'})
  expect(selectOptions(h('option',{label:'Singkat',value:'x'},'Panjang'))[0]?.label).toBe('Singkat')
 })
})
