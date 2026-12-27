declare module 'pdfmake/build/pdfmake' {
  const pdfMake: {
    vfs: Record<string, string>
    createPdf(definition: import('pdfmake/interfaces').TDocumentDefinitions): { getBlob(callback: (blob: Blob) => void): void }
  }
  export = pdfMake
}

declare module 'pdfmake/build/vfs_fonts' {
  const fonts: { pdfMake?: { vfs?: Record<string, string> } }
  export = fonts
}
