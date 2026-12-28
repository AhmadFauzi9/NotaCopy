import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces'
import type { ReceiptDocument } from '../domain/receiptDocument'
import { groupReceiptRows, receiptPageHeightMm, receiptPaperDimensions } from '../domain/receiptDocument'
import { rupiah } from '../lib/format'

interface PdfMakeBrowser {
  addVirtualFileSystem?:(vfs:Record<string,string>)=>void
  createPdf(definition: TDocumentDefinitions): { getBlob(callback: (blob: Blob) => void): void }
  vfs: Record<string, string>
}

async function logoForPdf(dataUrl: string): Promise<string> {
  const image = new Image()
  image.src = dataUrl
  try { await image.decode() } catch { throw new Error('Logo tidak dapat dibaca. Coba gunakan gambar PNG atau JPG.') }
  if (/^data:image\/(png|jpe?g);/i.test(dataUrl)) return dataUrl
  const scale = Math.min(1, 2048 / Math.max(image.naturalWidth, image.naturalHeight))
  const canvas = globalThis.document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Logo belum dapat disiapkan untuk PDF.')
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/png')
}

export async function createReceiptPdf(document: ReceiptDocument): Promise<Blob> {
  const pdfModule = await import('pdfmake/build/pdfmake') as unknown as { default?: PdfMakeBrowser } & PdfMakeBrowser
  const fontModule = await import('pdfmake/build/vfs_fonts') as unknown as { pdfMake?: { vfs?: Record<string, string> }; default?: { pdfMake?: { vfs?: Record<string, string> } } }
  const pdfMake = pdfModule.default ?? pdfModule
  // pdfmake 0.2.20 mengekspor peta font langsung; edisi lama memakai pdfMake.vfs.
  const vfs=fontModule.pdfMake?.vfs??fontModule.default?.pdfMake?.vfs??(fontModule.default??fontModule) as Record<string,string>
  if(!vfs['Roboto-Regular.ttf'])throw new Error('Font PDF belum tersedia. Muat ulang aplikasi lalu coba lagi.')
  pdfMake.vfs = vfs
  pdfMake.addVirtualFileSystem?.(vfs)
  const [widthMm, normalHeight] = receiptPaperDimensions(document.paperFormat, document.customWidthMm, document.customHeightMm)
  const heightMm = receiptPageHeightMm(document) || normalHeight
  const mmToPt = (mm: number) => mm * 72 / 25.4
  const thermal = document.paperFormat.startsWith('Thermal')
  const content: Content[] = []
  if (document.logoDataUrl) content.push({ image: await logoForPdf(document.logoDataUrl), fit: [90, 56], alignment: 'center', margin: [0, 0, 0, 5] })
  content.push({ text: document.businessName, bold: true, fontSize: 14, alignment: 'center', margin: [0, 0, 0, 2] })
  if (document.address) content.push({ text: document.address, alignment: 'center', fontSize: 8 })
  if (document.whatsapp) content.push({ text: document.whatsapp, alignment: 'center', fontSize: 8 })
  if (document.header) content.push({ text: document.header, alignment: 'center', margin: [0, 3, 0, 4] })
  content.push({ canvas: [{ type: 'line', x1: 0, y1: 1, x2: widthMm <= 58 ? 150 : Math.min(490, mmToPt(widthMm) - 30), y2: 1, lineWidth: .5, dash: { length: 2 } }], margin: [0, 3, 0, 4] })
  const meta = [`Nomor: ${document.invoiceNumber}`, `Tanggal: ${document.date}`]
  if (document.customer) meta.push(`Pelanggan: ${document.customer}`)
  content.push({ text: meta.join('\n'), fontSize: 8, margin: [0, 0, 0, 4] })
  if (thermal) {
    for (const group of groupReceiptRows(document.rows)) {
      content.push({text:group.name,bold:true,margin:[0,3,0,1]})
      for(const row of group.rows){
      if(row.itemName)content.push({text:row.itemName,bold:true,margin:[0,2,0,1]})
      for (const line of row.lines) {
        if(line.label!==row.name)content.push({ text: line.label, bold: true, margin: [0, 2, 0, 0] })
        content.push({ text: `${line.quantity} ${line.unit} × ${rupiah(line.unitPrice)}`, fontSize: 8 })
        content.push({ text: rupiah(line.amount), alignment: 'right', fontSize: 9, bold: true, margin: [0, 0, 0, 2] })
      }
      if (row.discount > 0) content.push({ text: `${row.discountLabel??'Diskon item'}: − ${rupiah(row.discount)}`, alignment: 'right', fontSize: 8, margin: [0, 0, 0, 2] })
      }
      if(group.rows.length>1)content.push({text:`Subtotal ${group.name}: ${rupiah(group.amount)}`,bold:true,alignment:'right',margin:[0,2,0,3]})
    }
  } else {
    const body: NonNullable<Extract<Content, { table: unknown }>['table']>['body'] = [
      [{ text: 'Layanan', bold: true }, { text: 'Jumlah', bold: true, alignment: 'right' }, { text: 'Harga satuan', bold: true, alignment: 'right' }, { text: 'Jumlah harga', bold: true, alignment: 'right' }],
    ]
    for (const group of groupReceiptRows(document.rows)) {
      body.push([{text:group.name,bold:true,colSpan:4},'','',''])
      for(const row of group.rows){
      for (const [index, line] of row.lines.entries()) {
        body.push([
          { text: `${index===0&&row.itemName?row.itemName+'\n':''}${line.label===row.name?'':line.label}`, bold: index === 0&&!!row.itemName },
          { text: `${line.quantity} ${line.unit}`, alignment: 'right' },
          { text: rupiah(line.unitPrice), alignment: 'right' },
          { text: rupiah(line.amount), alignment: 'right', bold: true },
        ])
      }
      if (row.discount > 0) body.push([{ text: row.discountLabel??'Diskon item' }, { text: '', alignment: 'right' }, { text: '', alignment: 'right' }, { text: `− ${rupiah(row.discount)}`, alignment: 'right' }])
      }
      if(group.rows.length>1)body.push([{text:`Subtotal ${group.name}`,bold:true,colSpan:3},'','',{text:rupiah(group.amount),bold:true,alignment:'right'}])
    }
    content.push({ table: { headerRows: 1, widths: ['*', 'auto', 'auto', 'auto'], body }, layout: { hLineWidth: (index: number) => index === 0 || index === 1 ? .6 : .35, vLineWidth: () => 0, hLineColor: () => '#777777', paddingLeft: () => 5, paddingRight: () => 5, paddingTop: () => 3, paddingBottom: () => 3 }, fontSize: 8, margin: [0, 2, 0, 4] })
  }
  content.push({ canvas: [{ type: 'line', x1: 0, y1: 1, x2: widthMm <= 58 ? 150 : Math.min(490, mmToPt(widthMm) - 30), y2: 1, lineWidth: .5, dash: { length: 2 } }], margin: [0, 3, 0, 4] })
  const totals: Content[] = [
    { text: `Subtotal: ${rupiah(document.subtotal)}`, alignment: 'right', margin: [0, 1, 0, 1] },
  ]
  if (document.discount > 0) totals.push({ text: `${document.discountLabel??'Diskon'}: − ${rupiah(document.discount)}`, alignment: 'right', margin: [0, 1, 0, 1] })
  totals.push({ text: `TOTAL TAGIHAN: ${rupiah(document.total)}`, alignment: 'right', bold: true, fontSize: 12, margin: [0, 3, 0, 4] })
  totals.push({ text: `Pembayaran diterima: ${rupiah(document.received)}`, alignment: 'right', margin: [0, 1, 0, 1] })
  if (document.change > 0) totals.push({ text: `Kembalian: ${rupiah(document.change)}`, alignment: 'right', margin: [0, 1, 0, 1] })
  if (document.remaining > 0) totals.push({ text: `Sisa tagihan: ${rupiah(document.remaining)}`, alignment: 'right', margin: [0, 1, 0, 1] })
  totals.push({ text: `Status pembayaran: ${document.status}`, alignment: 'right', bold: true, margin: [0, 3, 0, 2] })
  content.push(...totals)
  if (document.note) content.push({ text: `Catatan: ${document.note}`, fontSize: 8, margin: [0, 4, 0, 2] })
  if (document.footer) content.push({ text: document.footer, alignment: 'center', fontSize: 8, margin: [0, 5, 0, 0] })
  const definition: TDocumentDefinitions = {
    pageSize: { width: mmToPt(widthMm), height: mmToPt(heightMm) },
    pageMargins: [mmToPt(document.margins.left), mmToPt(document.margins.top), mmToPt(document.margins.right), mmToPt(document.margins.bottom)],
    content,
    defaultStyle: { font: 'Roboto', fontSize: 8 },
    info: { title: `Nota ${document.invoiceNumber}`, subject: 'NotaCopy', creator: 'NotaCopy' },
  }
  return new Promise((resolve, reject) => {
    try { pdfMake.createPdf(definition).getBlob(resolve) } catch (error) { reject(error) }
  })
}
