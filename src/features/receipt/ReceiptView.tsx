import type { ReceiptDocument, ReceiptRow } from '../../domain/receiptDocument'
import { receiptPageHeightMm, receiptPaperDimensions } from '../../domain/receiptDocument'
import { rupiah } from '../../lib/format'

function ReceiptRows({ row, thermal }: { row: ReceiptRow; thermal: boolean }) {
  const grouped = row.lines.length > 1 || row.lines[0]?.label !== row.name
  return <section className="receipt-row">
    {grouped && <strong className="receipt-row-name">{row.name}</strong>}
    {row.lines.map((line, index) => <div className="receipt-line" key={`${line.label}-${index}`}>
      <span className="receipt-line-label">{grouped ? line.label : row.name}</span>
      {thermal ? <span className="receipt-line-thermal">{line.quantity} {line.unit} × {rupiah(line.unitPrice)} = <strong>{rupiah(line.amount)}</strong></span> : <>
        <span>{line.quantity} {line.unit}</span>
        <span>{rupiah(line.unitPrice)}</span>
        <strong className="receipt-amount">{rupiah(line.amount)}</strong>
      </>}
    </div>)}
    {row.discount > 0 && <div className="receipt-line receipt-item-discount"><span>Diskon item</span><span className="receipt-line-amount">− {rupiah(row.discount)}</span></div>}
  </section>
}

export function ReceiptView({ document }: { document: ReceiptDocument }) {
  const [width] = receiptPaperDimensions(document.paperFormat, document.customWidthMm, document.customHeightMm)
  const pageHeight = receiptPageHeightMm(document)
  const thermal = document.paperFormat.startsWith('Thermal')
  return <>
    <style>{`@media print { @page { size: ${width}mm ${pageHeight}mm; margin: 0; } }`}</style>
    <article className="receipt-print-root" data-layout={thermal ? 'thermal' : 'table'} style={{ width: `${width}mm`, minHeight: thermal ? `${pageHeight}mm` : undefined, padding: `${document.margins.top}mm ${document.margins.right}mm ${document.margins.bottom}mm ${document.margins.left}mm` }}>
      {document.logoDataUrl && <img className="receipt-logo" src={document.logoDataUrl} alt="Logo usaha"/>}
      <h2 className="receipt-business-name">{document.businessName}</h2>
      {document.address && <p className="receipt-center">{document.address}</p>}
      {document.whatsapp && <p className="receipt-center">{document.whatsapp}</p>}
      {document.header && <p className="receipt-center receipt-header-copy">{document.header}</p>}
      <hr/>
      <div className="receipt-meta">
        <p><span>Nomor</span><strong>{document.invoiceNumber}</strong></p>
        <p><span>Tanggal</span><strong>{document.date}</strong></p>
        {document.customer && <p><span>Pelanggan</span><strong>{document.customer}</strong></p>}
      </div>
      <hr/>
      {!thermal && <div className="receipt-table-head" aria-hidden="true"><strong>Layanan</strong><strong>Jumlah</strong><strong>Harga satuan</strong><strong>Jumlah harga</strong></div>}
      <div className="receipt-item-list">{document.rows.map((row, index) => <ReceiptRows row={row} thermal={thermal} key={`${row.name}-${index}`}/>)}</div>
      <hr/>
      <div className="receipt-totals">
        <p><span>Subtotal</span><strong>{rupiah(document.subtotal)}</strong></p>
        {document.discount > 0 && <p><span>Diskon</span><strong>− {rupiah(document.discount)}</strong></p>}
        <h3><span>Total tagihan</span><strong>{rupiah(document.total)}</strong></h3>
        <p><span>Pembayaran diterima</span><strong>{rupiah(document.received)}</strong></p>
        {document.change > 0 && <p><span>Kembalian</span><strong>{rupiah(document.change)}</strong></p>}
        {document.remaining > 0 && <p><span>Sisa tagihan</span><strong>{rupiah(document.remaining)}</strong></p>}
        <p className="receipt-status"><span>Status pembayaran</span><strong>{document.status}</strong></p>
      </div>
      {document.note && <p className="receipt-note"><strong>Catatan:</strong> {document.note}</p>}
      {document.footer && <p className="receipt-center receipt-footer-copy">{document.footer}</p>}
    </article>
  </>
}
