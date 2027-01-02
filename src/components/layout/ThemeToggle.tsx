import {useRef,useState} from 'react'
import {Moon,Sun} from 'lucide-react'
import {useDemo} from '../../state/demo-context'

export function ThemeToggle(){
 const {settings,updateSettings,loading,reportError}=useDemo()
 const [saving,setSaving]=useState(false)
 const pending=useRef(false)
 const dark=settings.preferences.appearance==='Gelap'
 const toggle=async()=>{
  if(pending.current||loading)return
  pending.current=true;setSaving(true)
  try{await updateSettings({...settings,preferences:{...settings.preferences,appearance:dark?'Terang':'Gelap'}})}
  catch{reportError('Tema gagal disimpan. Coba kembali.')}
  finally{pending.current=false;setSaving(false)}
 }
 return <button data-action="neutral" type="button" className="navbar-theme-toggle" role="switch" aria-label="Tema gelap" aria-checked={dark} aria-busy={saving} title={dark?'Matikan tema gelap':'Aktifkan tema gelap'} disabled={loading||saving} onClick={()=>void toggle()}><span className="navbar-theme-track" aria-hidden="true"><span className="navbar-theme-thumb">{dark?<Moon size={11}/>:<Sun size={11}/>}</span></span></button>
}
