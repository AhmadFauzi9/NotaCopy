import { describe, expect, it } from 'vitest'
import { pageWindow, paginateItems } from '../../lib/pagination'

describe('pagination helpers', () => {
  it('memotong item sesuai halaman dan mengapit halaman di luar batas', () => {
    const data = Array.from({ length: 35 }, (_, i) => i + 1)
    const page1 = paginateItems(data, 1, 15)
    expect(page1.items).toHaveLength(15)
    expect(page1.startIndex).toBe(0)
    expect(page1.totalPages).toBe(3)

    const page3 = paginateItems(data, 99, 15)
    expect(page3.page).toBe(3)
    expect(page3.items).toEqual([31, 32, 33, 34, 35])
    expect(page3.startIndex).toBe(30)
  })

  it('menyusun jendela nomor halaman dengan elipsis saat halaman banyak', () => {
    expect(pageWindow(1, 5)).toEqual([1, 2, 3, 4, 5])
    expect(pageWindow(5, 10)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 10])
    expect(pageWindow(1, 10)).toEqual([1, 2, 'ellipsis', 10])
  })
})
