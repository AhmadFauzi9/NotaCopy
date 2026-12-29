import {useEffect,useRef} from 'react'
import {registerBackLayer} from '../../platform/backLayers'
export function useBackLayer(open:boolean,close:()=>void){
 const callback=useRef(close)
 useEffect(()=>{callback.current=close},[close])
 useEffect(()=>open?registerBackLayer(()=>callback.current()):undefined,[open])
}
