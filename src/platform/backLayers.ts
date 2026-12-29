type Layer={id:symbol;close:()=>void}
const layers:Layer[]=[]
export function registerBackLayer(close:()=>void){
 const layer={id:Symbol(),close};layers.push(layer)
 return()=>{const index=layers.findIndex(item=>item.id===layer.id);if(index>=0)layers.splice(index,1)}
}
export function dismissTopBackLayer(){
 const layer=layers.at(-1)
 if(!layer)return false
 layer.close();return true
}
declare global {interface Window {__notacopyDismissTopLayer?:()=>boolean}}
if(typeof window!=='undefined')window.__notacopyDismissTopLayer=dismissTopBackLayer
