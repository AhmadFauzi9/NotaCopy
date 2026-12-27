import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'
const adb=path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe')
const folder=process.env.NOTACOPY_PROOF_DIR||'docs/testing/smart-ux'
await fs.mkdir(folder,{recursive:true})
const b=await chromium.connectOverCDP('http://127.0.0.1:9244')
try{
  const p=b.contexts()[0].pages()[0]
  assert.match(await p.evaluate(()=>window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory',{directory:13})),/id\.notacopy\.app\.goal04qa$/)
  const deadline=Date.now()+180000
  console.log('Menunggu keyboard fisik pada Smart Input QA; tidak mengubah fokus/halaman.')
  let observed=false
  while(Date.now()<deadline){
    const ime=execFileSync(adb,['shell','dumpsys','input_method'],{encoding:'utf8',windowsHide:true})
    if(/mInputShown=true/.test(ime)&&await p.evaluate(()=>document.visibilityState==='visible'&&document.activeElement===document.querySelector('.smart-message-form textarea'))){
      await new Promise(r=>setTimeout(r,800))
      const result=await p.evaluate(()=>{const r=s=>{const e=document.querySelector(s);if(!e)return null;const a=e.getBoundingClientRect();return{x:a.x,y:a.y,right:a.right,bottom:a.bottom,width:a.width,height:a.height}};return{height:innerHeight,visualHeight:visualViewport.height,width:innerWidth,focused:document.activeElement?.tagName,visible:document.visibilityState,chatFocused:document.activeElement===document.querySelector('.smart-message-form textarea'),composer:r('.smart-message-form'),input:r('.smart-message-form textarea'),actions:r('.smart-checkout-bar'),nav:r('.bottom-nav'),scrollWidth:document.documentElement.scrollWidth}})
      await fs.writeFile(`${folder}/android-keyboard-device.png`,execFileSync(adb,['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}))
      const pass=!!result.input&&result.input.y>=0&&result.input.bottom<=result.visualHeight+1&&result.composer.bottom<=result.actions.y+1&&result.actions.bottom<=result.visualHeight+1&&result.scrollWidth<=result.width
      await fs.writeFile(`${folder}/android-keyboard-result.json`,JSON.stringify({...result,systemImeShown:true,physicalTapRequested:true,layoutPass:pass,method:'Ketukan fisik pengguna + dumpsys IME + DOM native + ADB screenshot'},null,2))
      assert.ok(pass,'Kolom chat dan tindakan harus terlihat dengan IME terbuka')
      console.log('PASS keyboard Android fisik: IME terbuka, composer dan tindakan berada dalam viewport')
      observed=true;break
    }
    await new Promise(r=>setTimeout(r,500))
  }
  if(!observed){await fs.writeFile(`${folder}/android-keyboard-result.json`,JSON.stringify({systemImeObserved:false,layout:'NOT VERIFIED live; responsive viewport tests recorded separately'},null,2));console.log('NOT VERIFIED live: keyboard tidak tertangkap dalam jendela observasi; konfirmasi manual dipertahankan')}
}finally{await b.close()}
