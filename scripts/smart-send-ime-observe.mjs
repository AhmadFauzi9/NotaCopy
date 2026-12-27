import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'
const folder='docs/testing/smart-chat-send'
const adb=path.join(process.env.LOCALAPPDATA,'Android/Sdk/platform-tools/adb.exe')
await fs.mkdir(folder,{recursive:true})
const b=await chromium.connectOverCDP('http://127.0.0.1:9244')
try {
  const p=b.contexts()[0].pages()[0]
  assert.match(await p.evaluate(()=>window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory',{directory:13})),/id\.notacopy\.app\.goal04qa$/)
  await p.evaluate(()=>{
    window.__sendObserverController?.abort()
    window.__sendObserverController=new AbortController()
    window.__sendProof={events:[],before:document.querySelectorAll('.smart-message.user').length}
    for(const type of ['pointerdown','pointerup','click','submit','focusout'])document.addEventListener(type,e=>{
      if(e.target.closest?.('.smart-message-form'))window.__sendProof.events.push({type,time:Date.now(),send:!!e.target.closest('[aria-label="Kirim"]'),focused:document.activeElement?.tagName})
    },{capture:true,signal:window.__sendObserverController.signal})
  })
  let imeSeen=false, result
  const deadline=Date.now()+180000
  console.log('Observer siap: menunggu IME fisik lalu satu ketukan Kirim. Tidak mengetuk atau mengirim otomatis.')
  while(Date.now()<deadline){
    const shown=/mInputShown=true/.test(execFileSync(adb,['shell','dumpsys','input_method'],{encoding:'utf8',windowsHide:true}))
    const state=await p.evaluate(()=>({...window.__sendProof,count:document.querySelectorAll('.smart-message.user').length,focused:document.activeElement===document.querySelector('.smart-message-form textarea'),text:document.querySelector('.smart-message-form textarea')?.value}))
    if(shown&&state.focused)imeSeen=true
    if(state.count>state.before){
      result={...state,imeSeen,systemImeAfterSend:shown,method:'Ketukan pengguna, DOM native, dumpsys IME, ADB screenshot'}
      await fs.writeFile(`${folder}/android-send-ime.png`,execFileSync(adb,['exec-out','screencap','-p'],{windowsHide:true,maxBuffer:16*1024*1024}))
      const sends=state.events.filter(e=>e.type==='pointerdown'&&e.send).length
      const pass=imeSeen&&sends===1&&state.count===state.before+1&&state.text===''
      await fs.writeFile(`${folder}/android-send-ime-result.json`,JSON.stringify({...result,sendPointerCount:sends,pass},null,2))
      assert.ok(pass,'Butuh IME nyata dan tepat satu ketukan untuk satu pesan')
      console.log('PASS satu ketukan Kirim ketika keyboard fisik terbuka');break
    }
    await new Promise(r=>setTimeout(r,250))
  }
  if(!result){await fs.writeFile(`${folder}/android-send-ime-result.json`,JSON.stringify({status:'NOT VERIFIED',imeSeen,reason:'Tidak ada ketukan kirim dalam jendela observasi'},null,2));console.log('NOT VERIFIED: belum ada ketukan pengguna')}
} finally {await b.close()}
