let backGuard: ((event: PopStateEvent) => void) | null = null

// Daftarkan sebelum BrowserRouter membuat listener history agar editor belum
// dilepas ketika pengguna membatalkan tombol Kembali Android/browser.
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', event => backGuard?.(event), true)
}

export function registerInvoiceBackGuard(guard: (event: PopStateEvent) => void) {
  backGuard = guard
  return () => { if (backGuard === guard) backGuard = null }
}
