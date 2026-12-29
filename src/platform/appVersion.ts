import {useEffect,useState} from 'react'
import {isTauri} from '@tauri-apps/api/core'
import {getVersion} from '@tauri-apps/api/app'
declare const __NOTACOPY_VERSION__:string
export function useAppVersion(){
 const [version,setVersion]=useState(isTauri()?'...':__NOTACOPY_VERSION__)
 useEffect(()=>{if(isTauri())void getVersion().then(setVersion).catch(()=>setVersion('Tidak tersedia'))},[])
 return version
}
