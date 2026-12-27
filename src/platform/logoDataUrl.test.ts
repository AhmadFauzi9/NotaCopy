import { describe, expect, it } from 'vitest'
import { logoDataUrl } from './logoDataUrl'

describe('logo tanpa ekstensi berkas pada URI Android', () => {
  it.each([
    [[137,80,78,71,13,10,26,10], 'image/png'],
    [[255,216,255], 'image/jpeg'],
    [[71,73,70,56,57,97], 'image/gif'],
    [[82,73,70,70,0,0,0,0,87,69,66,80], 'image/webp'],
  ] as const)('mendeteksi format dari isi %s', (bytes, mime) => {
    expect(logoDataUrl(bytes)).toBe(`data:${mime};base64,${btoa(String.fromCharCode(...bytes))}`)
  })
  it('menolak format tidak dikenal dan logo terlalu besar', () => {
    expect(() => logoDataUrl([0,1,2])).toThrow('Format logo')
    const oversized = new Array<number>(2 * 1024 * 1024 + 1).fill(0)
    oversized.splice(0, 3, 255, 216, 255)
    expect(() => logoDataUrl(oversized)).toThrow('2 MB')
  })
})
