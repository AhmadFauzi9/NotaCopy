export interface PrinterAdapter { preview(document: string): Promise<void> }
export interface BackupAdapter { backup(): Promise<{ simulated: true; message: string }> }
export interface LicensingAdapter { activate(code: string): Promise<{ simulated: true; active: boolean }> }
