// Registrasi panel yang datanya tidak berasal dari DemoProvider (mis. daftar file backup).
const panels=new Set<()=>Promise<void>>()
export function registerDataRefresh(callback:()=>Promise<void>){panels.add(callback);return()=>{panels.delete(callback)}}
export async function refreshActivePanels(){await Promise.all([...panels].map(callback=>callback()))}
