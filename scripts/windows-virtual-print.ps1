$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Printing;
public static class NotaCopyVirtualPrinter {
 public static void Print(string imagePath, string outputPath) {
  using(var image = Image.FromFile(imagePath))
  using(var document = new PrintDocument()) {
   document.DocumentName = "NotaCopy QA virtual receipt";
   document.PrinterSettings.PrinterName = "Microsoft Print to PDF";
   if(!document.PrinterSettings.IsValid) throw new Exception("Microsoft Print to PDF tidak tersedia");
   document.PrinterSettings.PrintToFile = true;
   document.PrinterSettings.PrintFileName = outputPath;
   document.PrintController = new StandardPrintController();
   document.DefaultPageSettings.PaperSize = new PaperSize("A4",827,1169);
   document.DefaultPageSettings.Margins = new Margins(0,0,0,0);
   document.PrintPage += (sender,args) => {
    var area = args.PageBounds;
    float factor = Math.Min((float)area.Width/image.Width,(float)area.Height/image.Height);
    args.Graphics.DrawImage(image,0,0,image.Width*factor,image.Height*factor);
    args.HasMorePages = false;
   };
   document.Print();
  }
 }
}
"@
$inputFile = (Resolve-Path 'docs/testing/pdf/windows-driver-input.png').Path
$outputFile = Join-Path (Get-Location).Path 'docs/testing/pdf/windows-driver.pdf'
if (Test-Path -LiteralPath $outputFile) { throw 'File QA sudah ada; gunakan output QA baru, jangan timpa tanpa pemeriksaan.' }
[NotaCopyVirtualPrinter]::Print($inputFile,$outputFile)
Write-Output "Virtual print request returned: $outputFile"
