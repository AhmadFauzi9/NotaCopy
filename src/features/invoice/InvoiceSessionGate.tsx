import { useEffect, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useDemo } from '../../state/demo-context'
import { invoiceSessionStore } from '../../repositories/InvoiceSessionRepository'
import { WorkspaceLoading } from '../../components/layout/WorkspaceLoading'

export function InvoiceSessionGate({ children }: { children: ReactNode }) {
  const { loading, transactions, reportError, error } = useDemo()
  const navigate = useNavigate()
  const location = useLocation()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (loading || ready || error) return
    let active = true
    void invoiceSessionStore.load().then(async () => {
      if (!active) return
      const session = invoiceSessionStore.current
      if (session?.editingId && !transactions.some(t => t.id === session.editingId && !t.deletedAt)) {
        await invoiceSessionStore.clear()
        reportError('Nota pada sesi sebelumnya tidak ditemukan. Pilih nota dari daftar transaksi.')
      } else if (session && location.pathname === '/') {
        navigate('/buat-nota', { replace: true })
      }
    }).catch(() => {
      if (active) reportError('Sesi edit sebelumnya belum dapat dipulihkan. Transaksi tersimpan tetap tersedia di daftar nota.')
    }).finally(() => { if (active) setReady(true) })
    return () => { active = false }
  }, [loading, ready, transactions, reportError, navigate, location.pathname, error])
  return ready || error ? children : <WorkspaceLoading />
}
