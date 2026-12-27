interface CloseWindow {
  onCloseRequested(handler:(event:{preventDefault():void})=>void):Promise<()=>void>
  close():Promise<void>
}

/** Tutup native memakai modal aplikasi; jangan tutup sebelum sesi berhasil disimpan. */
export async function registerWindowCloseGuard(window:CloseWindow, mayClose:()=>Promise<boolean>, onError:(error:unknown)=>void) {
  let allowed=false, asking=false, disposed=false
  const unlisten=await window.onCloseRequested(event=>{
    if(allowed)return
    event.preventDefault()
    if(asking||disposed)return
    asking=true
    void mayClose().then(async accepted=>{
      if(!accepted||disposed)return
      allowed=true
      try {await window.close()}catch(error){allowed=false;throw error}
    }).catch(onError).finally(()=>{asking=false})
  })
  return()=>{disposed=true;unlisten()}
}
