export const DEFAULT_PAGE_SIZE = 15

export function paginateItems<T>(items: readonly T[], page: number, pageSize = DEFAULT_PAGE_SIZE) {
  const safeSize = Math.max(1, pageSize)
  const totalPages = Math.max(1, Math.ceil(items.length / safeSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const startIndex = (safePage - 1) * safeSize
  return {
    items: items.slice(startIndex, startIndex + safeSize),
    page: safePage,
    totalPages,
    startIndex,
  }
}

export function pageWindow(current: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1)
  const pages: (number | 'ellipsis')[] = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(totalPages - 1, current + 1)
  if (start > 2) pages.push('ellipsis')
  for (let page = start; page <= end; page++) pages.push(page)
  if (end < totalPages - 1) pages.push('ellipsis')
  pages.push(totalPages)
  return pages
}
