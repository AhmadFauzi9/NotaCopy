import type { ReceiptDocument, ReceiptRow } from '../../domain/receiptDocument'
import { groupReceiptRows, receiptPageHeightMm, receiptPaperDimensions } from '../../domain/receiptDocument'
import { rupiah } from '../../lib/format'

function ReceiptRows({ row, thermal }: { row: ReceiptRow; thermal: boolean }) {
  return <section className="receipt-row">
    {row.itemName && <strong className="receipt-item-name">{row.itemName}</strong>}
    {row.lines.map((line, index) => <div className="receipt-line" key={`${line.label}-${index}`}>
      <span className="receipt-line-label">{line.label===row.name?'':line.label}</span>
      {thermal ? <span className="receipt-line-thermal">{line.quantity} {line.unit} × {rupiah(line.unitPrice)} = <strong>{rupiah(line.amount)}</strong></span> : <>
        <span>{line.quantity} {line.unit}</span>
        <span>{rupiah(line.unitPrice)}</span>
        <strong className="receipt-amount">{rupiah(line.amount)}</strong>
      </>}
    </div>)}
    {row.discount > 0 && <div className="receipt-line receipt-item-discount"><span>{row.discountLabel??'Diskon item'}</span><span className="receipt-line-amount">− {rupiah(row.discount)}</span></div>}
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
      <div className="receipt-item-list">{groupReceiptRows(document.rows).map(group=><section className="receipt-service-group" key={group.key}>
        <strong className="receipt-row-name">{group.name}</strong>
        {group.rows.map((row,index)=><ReceiptRows row={row} thermal={thermal} key={index}/>)}
        {group.rows.length>1&&<p className="receipt-group-total"><span>Subtotal {group.name}</span><strong>{rupiah(group.amount)}</strong></p>}
      </section>)}</div>
      <hr/>
      <div className="receipt-totals">
        <p><span>Subtotal</span><strong>{rupiah(document.subtotal)}</strong></p>
        {document.discount > 0 && <p><span>{document.discountLabel ?? 'Diskon'}</span><strong>− {rupiah(document.discount)}</strong></p>}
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
