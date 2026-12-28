export const DRIVE_SCOPE='https://www.googleapis.com/auth/drive.file'
export interface GoogleTokenResponse {access_token?:string;expires_in?:number|string;scope?:string;error?:string}
export interface GoogleOAuth {
  initTokenClient(config:{client_id:string;scope:string;include_granted_scopes:boolean;callback:(response:GoogleTokenResponse)=>void;error_callback:(error:{type?:string})=>void}):{requestAccessToken(options:{prompt:string}):void}
  revoke(token:string,callback:(response:{successful?:boolean})=>void):void
}
type GoogleWindow=Window&{google?:{accounts?:{oauth2?:GoogleOAuth}}}
let loading:Promise<GoogleOAuth>|undefined
export function loadGoogleIdentity():Promise<GoogleOAuth> {
  const ready=(window as GoogleWindow).google?.accounts?.oauth2
  if(ready)return Promise.resolve(ready)
  if(loading)return loading
  loading=new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    const fail=()=>{clearTimeout(timeout);script.remove();loading=undefined;reject(new Error('Layanan login Google belum dapat dimuat. Periksa internet, lalu coba lagi.'))}
    const timeout=window.setTimeout(fail,20000)
    script.src='https://accounts.google.com/gsi/client';script.async=true;script.defer=true
    script.onerror=fail
    script.onload=()=>{clearTimeout(timeout);const api=(window as GoogleWindow).google?.accounts?.oauth2;if(api)resolve(api);else fail()}
    document.head.append(script)
  })
  return loading
}
