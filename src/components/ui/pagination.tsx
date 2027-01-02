import { ChevronLeft, ChevronRight } from 'lucide-react'
import { DEFAULT_PAGE_SIZE, pageWindow } from '../../lib/pagination'

export function Pagination({
  page,
  totalItems,
  pageSize = DEFAULT_PAGE_SIZE,
  onPageChange,
  itemLabel = 'data',
}: {
  page: number
  totalItems: number
  pageSize?: number
  onPageChange: (nextPage: number) => void
  itemLabel?: string
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / Math.max(1, pageSize)))
  if (totalItems <= pageSize || totalPages <= 1) return null
  const safePage = Math.min(Math.max(1, page), totalPages)
  const from = (safePage - 1) * pageSize + 1
  const to = Math.min(totalItems, safePage * pageSize)
  const visible = pageWindow(safePage, totalPages)

  return (
    <nav className="flex flex-col items-center justify-center gap-2.5 border-t border-slate-100 px-3.5 py-3 text-xs text-slate-500" aria-label={`Navigasi halaman ${itemLabel}`}>
      <span className="text-center">
        Menampilkan <strong className="font-semibold text-slate-700">{from}–{to}</strong> dari{' '}
        <strong className="font-semibold text-slate-700">{totalItems}</strong> {itemLabel}
      </span>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button data-action="neutral"
          type="button"
          className="inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 font-medium text-slate-600 hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-45 cursor-pointer"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft size={16} aria-hidden="true" />
          <span className="hidden sm:inline">Sebelumnya</span>
        </button>
        {visible.map((entry, index) =>
          entry === 'ellipsis' ? (
            <span key={`ellipsis-${index}`} className="px-1.5 text-slate-400" aria-hidden="true">
              …
            </span>
          ) : (
            <button data-action="neutral"
              key={entry}
              type="button"
              className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 font-semibold transition-colors cursor-pointer ${
                entry === safePage
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
              aria-label={`Halaman ${entry}`}
              aria-current={entry === safePage ? 'page' : undefined}
              onClick={() => onPageChange(entry)}
            >
              {entry}
            </button>
          ),
        )}
        <button data-action="neutral"
          type="button"
          className="inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 font-medium text-slate-600 hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-45 cursor-pointer"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          aria-label="Halaman berikutnya"
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}
