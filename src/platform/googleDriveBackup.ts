import {MAX_BROWSER_BACKUP_BYTES,sha256,validateBrowserBackup} from '../domain/browserBackup'
import {browserDriveFolders,type DriveFolderRepository} from '../repositories/DriveFolderRepository'
import {DRIVE_SCOPE,loadGoogleIdentity,type GoogleOAuth,type GoogleTokenResponse} from './googleDriveIdentity'

const API='https://www.googleapis.com/drive/v3'
const FOLDER_MIME='application/vnd.google-apps.folder'
export interface DriveFile {id:string;name:string;size?:string;createdTime?:string;sha256Checksum?:string;appProperties?:Record<string,string>;mimeType?:string;trashed?:boolean}
export interface DriveConnection {status:'disconnected'|'connecting'|'connected'|'expired';account?:string;expiresAt?:number}
export class DriveBackupError extends Error {
  readonly code:string
  constructor(code:string,message:string){super(message);this.name='DriveBackupError';this.code=code}
}
export const driveErrorMessage=(error:unknown)=>error instanceof Error&&error.name!=='AbortError'?error.message:'Operasi dihentikan. Hubungkan akun dan coba lagi bila diperlukan.'
export class GoogleDriveBackup {
  private token=''
  private expiresAt=0
  private accountKey=''
  private oauth?:GoogleOAuth
  private authPending?:{resolve:()=>void;reject:(reason:Error)=>void;timer:ReturnType<typeof setTimeout>}
  private connection:DriveConnection={status:'disconnected'}
  private listeners=new Set<()=>void>()
  private controller=new AbortController()
  private epoch=0
  private folderWork?:Promise<string>
  private verified=new Map<string,string>()
  private verificationFailures=new Set<string>()
  private clientId:string
  private transport:typeof fetch
  private folders:DriveFolderRepository
  constructor(clientId:string,transport:typeof fetch=fetch,folders:DriveFolderRepository=browserDriveFolders){this.clientId=clientId;this.transport=transport;this.folders=folders}
  subscribe=(listener:()=>void)=>{this.listeners.add(listener);return()=>{this.listeners.delete(listener)}}
  snapshot=()=>this.connection
  private emit(state:DriveConnection){this.connection=state;for(const listener of this.listeners)listener()}
  private checkEpoch(epoch:number){if(epoch!==this.epoch)throw new DriveBackupError('cancelled','Operasi dibatalkan karena akun berubah.')}
  async prepare(oauth?:GoogleOAuth){this.oauth=oauth??await loadGoogleIdentity()}
  /** Dipanggil langsung dari klik; popup tidak menunggu fetch/script async. */
  connect():Promise<void> {
    if(typeof navigator!=='undefined'&&navigator.onLine===false)return Promise.reject(new Error('Internet terputus. Sambungkan internet sebelum menghubungkan Google.'))
    if(!this.oauth)return Promise.reject(new Error('Login Google belum siap. Tunggu sebentar lalu coba lagi.'))
    if(!/^\d+-[a-z0-9]+\.apps\.googleusercontent\.com$/.test(this.clientId))return Promise.reject(new Error('Client ID Google belum diatur dengan benar.'))
    if(this.authPending)return Promise.reject(new Error('Selesaikan jendela login Google yang sedang terbuka.'))
    this.clearSession();const epoch=this.epoch
    this.emit({status:'connecting'})
    return new Promise((resolve,reject)=>{
      this.authPending={resolve,reject,timer:setTimeout(()=>this.authFailed('Login belum selesai. Tutup jendela Google lalu coba lagi.'),120000)}
      const callback=(response:GoogleTokenResponse)=>{
        if(epoch!==this.epoch||!this.authPending)return
        if(response.error){this.authFailed(response.error==='access_denied'?'Login dibatalkan atau izin Drive belum diberikan.':'Login Google gagal. Periksa origin OAuth dan akun penguji di Google Cloud.');return}
        if(!response.access_token||!response.scope?.split(' ').includes(DRIVE_SCOPE)||!Number.isFinite(Number(response.expires_in))||Number(response.expires_in)<=0){this.authFailed('Izin drive.file belum diberikan. Hubungkan ulang dan izinkan akses cadangan.');return}
        this.token=response.access_token;this.expiresAt=Date.now()+Number(response.expires_in)*1000
        void this.api('/about?fields=user(displayName,emailAddress,permissionId)').then(async result=>{
          const value=await result.json() as {user?:{displayName?:string;emailAddress?:string;permissionId?:string}}
          if(epoch!==this.epoch||!this.authPending)return
          if(!value.user?.permissionId)throw new Error('Akun Drive tidak dapat dikenali. Hubungkan ulang.')
          this.accountKey=value.user.permissionId
          const pending=this.authPending;clearTimeout(pending.timer);this.authPending=undefined
          this.emit({status:'connected',account:value.user.emailAddress??value.user.displayName??'Akun Google',expiresAt:this.expiresAt});pending.resolve()
        }).catch(()=>{if(epoch===this.epoch)this.authFailed('Akun Google belum dapat diperiksa. Periksa internet atau izin Drive, lalu hubungkan ulang.')})
      }
      try{
        this.oauth!.initTokenClient({client_id:this.clientId,scope:DRIVE_SCOPE,include_granted_scopes:false,callback,error_callback:error=>{
          if(epoch!==this.epoch)return
          this.authFailed(error.type==='popup_closed'?'Login Google dibatalkan.':error.type==='popup_failed_to_open'?'Jendela login diblokir browser. Izinkan popup untuk situs ini lalu coba lagi.':'Login Google belum berhasil. Coba lagi.')
        }}).requestAccessToken({prompt:'select_account'})
      }catch{this.authFailed('Jendela login tidak dapat dibuka. Izinkan popup lalu coba lagi.')}
    })
  }
  private authFailed(message:string){
    const pending=this.authPending;this.authPending=undefined
    if(pending)clearTimeout(pending.timer)
    this.token='';this.expiresAt=0;this.emit({status:'disconnected'});pending?.reject(new Error(message))
  }
  private clearSession(){
    this.epoch++;this.controller.abort();this.controller=new AbortController()
    const pending=this.authPending;this.authPending=undefined
    if(pending){clearTimeout(pending.timer);pending.reject(new Error('Login dibatalkan.'))}
    this.token='';this.expiresAt=0;this.accountKey='';this.verified.clear();this.verificationFailures.clear();this.folderWork=undefined
  }
  async disconnect():Promise<boolean>{
    const token=this.token,oauth=this.oauth
    this.clearSession();this.emit({status:'disconnected'})
    if(!token||!oauth)return false
    return new Promise(resolve=>{const timer=setTimeout(()=>resolve(false),5000);try{oauth.revoke(token,result=>{clearTimeout(timer);resolve(result.successful===true)})}catch{clearTimeout(timer);resolve(false)}})
  }
  expireIfNeeded(){if(this.token&&Date.now()>=this.expiresAt-15000){this.token='';this.emit({status:'expired',account:this.connection.account})}}
  private async api(path:string,init:RequestInit={},upload=false):Promise<Response>{
    this.expireIfNeeded()
    if(!this.token)throw new DriveBackupError('auth','Sesi Google berakhir. Klik Hubungkan Akun Google untuk melanjutkan.')
    if(typeof navigator!=='undefined'&&navigator.onLine===false)throw new DriveBackupError('offline','Internet terputus. Sambungkan internet lalu coba lagi.')
    const epoch=this.epoch
    let response:Response
    try{
      response=await this.transport.call(globalThis,(upload?'https://www.googleapis.com/upload/drive/v3':API)+path,{...init,headers:{...init.headers,Authorization:'Bearer '+this.token},signal:AbortSignal.any([this.controller.signal,AbortSignal.timeout(30000)]),redirect:'error',cache:'no-store'})
    }catch{
      if(epoch!==this.epoch)throw new DriveBackupError('cancelled','Operasi dibatalkan karena akun diputuskan.')
      throw new DriveBackupError('network','Koneksi ke Google Drive terputus atau terlalu lama. Periksa internet lalu muat ulang riwayat sebelum mencoba lagi.')
    }
    if(epoch!==this.epoch)throw new DriveBackupError('cancelled','Operasi dibatalkan karena akun diputuskan.')
    if(response.ok)return response
    if(response.status===401){this.token='';this.emit({status:'expired',account:this.connection.account});throw new DriveBackupError('auth','Sesi Google berakhir. Hubungkan akun kembali.')}
    if(response.status===404)throw new DriveBackupError('not-found','Folder atau file cadangan tidak ditemukan atau aksesnya sudah berubah.')
    if(response.status===409)throw new DriveBackupError('conflict','Operasi ini sudah ada di Drive. Muat ulang riwayat untuk memeriksanya.')
    if(response.status===403){
      const body=await response.json().catch(()=>null) as {error?:{errors?:{reason?:string}[]}}|null
      const reasons=body?.error?.errors?.map(item=>item.reason)??[]
      throw new DriveBackupError('permission',reasons.includes('storageQuotaExceeded')?'Penyimpanan Google Drive penuh. Kosongkan ruang melalui Drive Anda lalu coba lagi.':'Google Drive menolak akses. Periksa izin drive.file, aktivasi API, atau batas penggunaan Google Cloud.')
    }
    throw new DriveBackupError('api',response.status===429?'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.':'Google Drive sedang bermasalah. Muat ulang riwayat sebelum mencoba lagi.')
  }
  private async list(query:string):Promise<DriveFile[]>{
    const files:DriveFile[]=[];let next=''
    do{
      const params=new URLSearchParams({q:query,spaces:'drive',pageSize:'100',fields:'nextPageToken,files(id,name,size,createdTime,sha256Checksum,appProperties,mimeType,trashed)',orderBy:'createdTime desc',...(next?{pageToken:next}:{})})
      const result=await(await this.api('/files?'+params)).json() as {files?:DriveFile[];nextPageToken?:string}
      if(!Array.isArray(result.files))throw new Error('Daftar file Drive tidak dapat dibaca. Coba muat ulang.')
      files.push(...result.files);next=result.nextPageToken??''
    }while(next)
    return files
  }
  async folder():Promise<string>{
    if(this.folderWork)return this.folderWork
    const account=this.accountKey,epoch=this.epoch
    if(!account)throw new Error('Hubungkan akun Google terlebih dahulu.')
    const findOrCreate=async()=>{
      this.checkEpoch(epoch)
      const found=await this.list("trashed = false and mimeType = '"+FOLDER_MIME+"' and name = 'NotaCopy QA' and 'me' in owners")
      this.checkEpoch(epoch)
      if(found.length){const id=found.at(-1)!.id;this.folders.write(account,id);return id}
      // ID dicatat SEBELUM create: retry memakai ID yang sama jika respons create terputus.
      let id=this.folders.read(account)
      if(id){
        try{
          const file=await(await this.api('/files/'+encodeURIComponent(id)+'?fields=id,name,mimeType,trashed')).json() as DriveFile
          this.checkEpoch(epoch)
          if(!file.trashed&&file.name==='NotaCopy QA'&&file.mimeType===FOLDER_MIME)return id
          if(!file.trashed)throw new Error('Folder QA tersimpan sudah berubah. Periksa folder melalui Google Drive sebelum mencoba lagi.')
          id=null
        }catch(error){if(!(error instanceof DriveBackupError&&error.code==='not-found'))throw error}
      }
      if(!id){const generated=await(await this.api('/files/generateIds?count=1&space=drive')).json() as {ids?:string[]};this.checkEpoch(epoch);id=generated.ids?.[0]??null;if(!id)throw new Error('ID folder Drive belum tersedia. Coba lagi.');this.folders.write(account,id)}
      try{
        await this.api('/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,name:'NotaCopy QA',mimeType:FOLDER_MIME,appProperties:{notacopy:'browser-qa-folder-v1'}})})
      }catch(error){if(!(error instanceof DriveBackupError&&error.code==='conflict'))throw error}
      return id
    }
    const work=typeof navigator!=='undefined'&&navigator.locks?navigator.locks.request('notacopy-qa-drive-folder:'+account,findOrCreate):findOrCreate()
    this.folderWork=work
    try{return await work}finally{if(this.folderWork===work)this.folderWork=undefined}
  }
  async history():Promise<DriveFile[]>{
    const epoch=this.epoch
    const folder=await this.folder()
    this.checkEpoch(epoch)
    return this.list("trashed = false and '"+folder.replace(/'/g,"\\'")+"' in parents and appProperties has { key='notacopy' and value='browser-qa-v1' }")
  }
  isVerified(file:DriveFile){return this.verified.get(file.id)===(file.sha256Checksum??file.appProperties?.sha256)&&this.verified.has(file.id)}
  async remove(file:DriveFile){
    const epoch=this.epoch,folder=await this.folder()
    this.checkEpoch(epoch)
    const info=await(await this.api('/files/'+encodeURIComponent(file.id)+'?fields=id,mimeType,parents,appProperties,trashed')).json() as {mimeType?:string;parents?:string[];appProperties?:Record<string,string>;trashed?:boolean}
    this.checkEpoch(epoch)
    if(info.trashed||info.mimeType==='application/vnd.google-apps.folder'||!info.parents?.includes(folder)||info.appProperties?.notacopy!=='browser-qa-v1')throw new Error('Pilih backup NotaCopy dari riwayat akun ini.')
    await this.api('/files/'+encodeURIComponent(file.id),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({trashed:true})})
    this.checkEpoch(epoch);this.verified.delete(file.id);this.verificationFailures.delete(file.id)
  }
  verificationFailed(file:DriveFile){return this.verificationFailures.has(file.id)}
  async download(file:DriveFile):Promise<Uint8Array<ArrayBuffer>>{
    const epoch=this.epoch
    this.verified.delete(file.id);this.verificationFailures.add(file.id)
    if(file.appProperties?.notacopy!=='browser-qa-v1'||!file.size||Number(file.size)>MAX_BROWSER_BACKUP_BYTES||Number(file.size)<=0)throw new Error('File bukan cadangan browser QA yang didukung atau ukurannya melebihi 5 MB.')
    const response=await this.api('/files/'+encodeURIComponent(file.id)+'?alt=media')
    const reader=response.body?.getReader(),parts:Uint8Array[]=[],expected=Number(file.size)
    if(!reader)throw new Error('Isi file unduhan kosong.')
    let received=0
    while(true){
      let chunk:ReadableStreamReadResult<Uint8Array<ArrayBuffer>>
      try{chunk=await reader.read()}catch{throw new Error('Unduhan terputus. Periksa internet dan coba Unduh & periksa lagi.')}
      const {value,done}=chunk
      if(done)break
      received+=value.byteLength
      if(received>expected||received>MAX_BROWSER_BACKUP_BYTES){await reader.cancel();throw new Error('Ukuran unduhan melebihi batas cadangan QA. File tidak diunduh ke perangkat.')}
      parts.push(value)
    }
    const buffer=new ArrayBuffer(received),bytes=new Uint8Array(buffer);let offset=0
    for(const part of parts){bytes.set(part,offset);offset+=part.byteLength}
    if(buffer.byteLength!==Number(file.size)||buffer.byteLength>MAX_BROWSER_BACKUP_BYTES)throw new Error('Ukuran file unduhan tidak cocok. File tidak diunduh ke perangkat.')
    const hash=await sha256(bytes)
    if(!file.appProperties.sha256||file.appProperties.sha256!==hash||(file.sha256Checksum&&file.sha256Checksum!==hash))throw new Error('Checksum file Drive tidak cocok. File tidak diunduh ke perangkat.')
    await validateBrowserBackup(bytes)
    this.checkEpoch(epoch)
    this.verified.set(file.id,hash)
    this.verificationFailures.delete(file.id)
    return bytes
  }
  async upload(backup:{name:string;bytes:Uint8Array<ArrayBuffer>}):Promise<DriveFile>{
    const epoch=this.epoch
    await validateBrowserBackup(backup.bytes)
    this.checkEpoch(epoch)
    const folder=await this.folder(),hash=await sha256(backup.bytes)
    this.checkEpoch(epoch)
    const boundary='notacopy_'+crypto.randomUUID().replaceAll('-','')
    const metadata={name:backup.name,mimeType:'application/json',parents:[folder],appProperties:{notacopy:'browser-qa-v1',sha256:hash}}
    const body=new Blob([`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n`,backup.bytes,`\r\n--${boundary}--`],{type:'multipart/related; boundary='+boundary})
    const file=await(await this.api('/files?uploadType=multipart&fields=id,name,size,createdTime,sha256Checksum,appProperties',{method:'POST',headers:{'Content-Type':body.type},body},true)).json() as DriveFile
    this.checkEpoch(epoch)
    // Sukses hanya setelah dibaca kembali dari Drive dan integritas cocok.
    await this.download(file)
    return file
  }
}

export const driveBrowserEnabled=import.meta.env.DEV&&import.meta.env.VITE_GOOGLE_DRIVE_BROWSER_QA==='true'
export const googleDriveBackup=new GoogleDriveBackup(import.meta.env.VITE_GOOGLE_CLIENT_ID??'')
