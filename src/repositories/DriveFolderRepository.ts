/** Hanya ID folder/operasi, tidak menyimpan token atau identitas email. */
export interface DriveFolderRepository {read(account:string):string|null;write(account:string,id:string):void}
export const browserDriveFolders:DriveFolderRepository={
  read(account){try{return localStorage.getItem('notacopy-qa-drive-folder:'+account)}catch{return null}},
  write(account,id){try{localStorage.setItem('notacopy-qa-drive-folder:'+account,id)}catch{throw new Error('Penyimpanan ID folder tidak tersedia. Izinkan penyimpanan situs agar folder tidak dibuat berulang.') }}
}
