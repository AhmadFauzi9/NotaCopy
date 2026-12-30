import '../../styles/transaction-status-tabs.css'
import { useState } from 'react'
import { BadgeCheck, Clock3, FilePenLine, Layers3, Wallet, Trash2 } from 'lucide-react'
import { InvoiceList } from './InvoiceList'
import { PaymentsPage } from '../payments/PaymentsPage'

const tabs = [
  { label: 'Semua nota', icon: Layers3 },
  { label: 'Belum lunas', icon: Clock3 },
  { label: 'Lunas', icon: BadgeCheck },
  { label: 'Draft', icon: FilePenLine },
  { label: 'Pembayaran & piutang', icon: Wallet },
  { label: 'Tempat Sampah', icon: Trash2 },
]

export function TransactionWorkspace() {
  const [highlightedId,setHighlightedId]=useState('')
  const [tab, setTab] = useState('Semua nota')
  const navigation = <div className="order-status-filters transaction-status-tabs transaction-reference-tabs" role="tablist" aria-label="Transaksi dan pembayaran">{tabs.map(({ label, icon: Icon }) => <button data-action="neutral" type="button" role="tab" data-transaction-filter={label} aria-label={label} title={label} aria-selected={tab === label} onClick={() => setTab(label)} key={label}><Icon size={16} aria-hidden="true"/><span>{label==='Semua nota'?'Semua':label==='Pembayaran & piutang'?'Piutang':label==='Tempat Sampah'?'Sampah':label}</span></button>)}</div>
  return tab === 'Pembayaran & piutang' ? <PaymentsPage afterHeading={navigation}/> : <InvoiceList onDuplicateCreated={id=>{setHighlightedId(id);setTab('Draft')}} highlightedId={highlightedId} key={tab} afterHeading={navigation} initialFilter={tab === 'Tempat Sampah' ? 'trash' : tab === 'Draft' ? 'Draft' : tab === 'Lunas' ? 'Lunas' : tab === 'Belum lunas' ? 'unpaid' : 'all'}/>
}
