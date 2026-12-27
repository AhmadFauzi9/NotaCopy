import { describe, expect, it } from 'vitest'
import { normalizeNumberInput } from './numberInput'

describe('Teks input angka', () => {
  it.each([['', ''], ['0', '0'], ['00', '0'], ['05', '5'], ['00010', '10'], ['000.50', '0.50'], ['0.05', '0.05'], ['-005', '-5'], ['+005', '+5']])('merapikan %s menjadi %s', (input, expected) => {
    expect(normalizeNumberInput(input)).toBe(expected)
  })
  it('mempertahankan semua digit angka besar agar validasi asli menentukan batasnya', () => {
    expect(normalizeNumberInput('0009007199254740993')).toBe('9007199254740993')
  })
})
