import {useBackLayer} from '../ui/useBackLayer'
import {PullToRefresh} from './PullToRefresh'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Printer, Menu, Plus, Settings, X } from 'lucide-react'
import { navigation } from '../../features/navigation/navigation'
import { useDemo } from '../../state/demo-context'
import {useAppVersion} from '../../platform/appVersion'
import {setPrintPreferences} from '../../platform/windowsPrinter'
import {ThemeToggle} from './ThemeToggle'
import { BusinessAvatar } from './BusinessAvatar'
export function AppShell() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  useBackLayer(open,()=>setOpen(false))
  const { native, error, loading, settings, refresh } = useDemo()
  const areaRef=useRef<HTMLDivElement>(null)
  const version=useAppVersion()
  useEffect(()=>{
    const area=areaRef.current
    if(!area)return
    let last=-1
    const observer=new ResizeObserver(update)
    function update(){
      const bars=[...document.querySelectorAll<HTMLElement>('.bottom-nav,.invoice-mobile-actions')]
      let top=window.innerHeight
      for(const bar of bars){observer.observe(bar);const rect=bar.getBoundingClientRect();if(getComputedStyle(bar).position==='fixed'&&rect.height>0)top=Math.min(top,rect.top)}
      const inset=Math.max(0,Math.ceil(window.innerHeight-top))
      if(inset!==last){area!.style.setProperty('--fixed-bottom-space',inset+'px');last=inset}
    }
    const mutations=new MutationObserver(update)
    mutations.observe(area,{childList:true,subtree:true});window.addEventListener('resize',update);update()
    return()=>{observer.disconnect();mutations.disconnect();window.removeEventListener('resize',update)}
  },[pathname,loading])
  useEffect(()=>{document.documentElement.dataset.theme=settings.preferences.appearance==='Gelap'?'dark':'light'},[settings.preferences.appearance])
  useEffect(()=>setPrintPreferences(settings.preferences),[settings.preferences])
  return <div className="app-shell">
    {open && <button className="menu-backdrop" aria-label="Tutup menu" onClick={() => setOpen(false)} />}
    <aside className={`sidebar ${open ? 'is-open' : ''}`}>
      <NavLink to="/" className="brand"><span className="brand-mark"><Printer size={23} /></span>Nota<span>Copy</span></NavLink>
      <button className="mobile-close" aria-label="Tutup menu" onClick={() => setOpen(false)}><X /></button>
      <div className="shop"><BusinessAvatar className="shop-avatar" profile={settings.businessProfile}/><div><strong>{settings.businessProfile.name || 'Profil usaha'}</strong><small>{settings.businessProfile.category??'Usaha fotokopi & print'}</small></div></div>
      <NavLink to="/buat-nota" className={({ isActive }) => `primary-create${isActive ? ' active' : ''}`}>+ Buat Nota</NavLink><p className="nav-caption">RUANG KERJA</p>
      <nav aria-label="Navigasi utama">{navigation.map(({ path, label, icon: Icon }, i) => <div key={path}>{i === 8 && <p className="nav-caption secondary-caption">PREFERENSI</p>}<NavLink to={path} end={path === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><Icon size={19} /><span>{label}</span></NavLink></div>)}</nav>
      <div className="sidebar-bottom"><span className="basic-label">BASIC · {native ? 'Lokal' : 'Prototype'}</span><p>Sederhana untuk usaha Anda.</p><small>NotaCopy v{version}</small></div>
    </aside>
    <PullToRefresh refresh={refresh}/><div ref={areaRef} className="main-area"><header className="topbar"><div className="flex items-center gap-2"><button className="mobile-menu" onClick={() => setOpen(true)} aria-label="Buka seluruh menu"><Menu /></button><NavLink to="/" className="brand !m-0 !text-[18px] lg:!hidden"><span className="brand-mark !w-8 !h-8 !mr-2 !rounded-[8px]"><Printer size={18} /></span>Nota<span>Copy</span></NavLink></div><div className="topbar-right">{!native && <span className="demo-pill"><span />Mode demo</span>}<ThemeToggle/><NavLink to="/pengaturan" className="icon-button navbar-settings" aria-label="Buka Pengaturan"><Settings size={21}/></NavLink><BusinessAvatar className="user-avatar" profile={settings.businessProfile}/></div></header>{error&&<p className="page-content form-error" role="alert">{error}</p>}<main key={loading ? 'loading' : pathname}>{loading?<p className="page-content" role="status">Memuat data lokal…</p>:<Outlet />}</main></div>
    <nav className="bottom-nav" aria-label="Navigasi mobile">{[navigation[0]!, navigation[1]!, {path:'/buat-nota',label:'Buat Nota',icon:Plus}, navigation[2]!,navigation[3]!].map(({path,label,icon:Icon}) => <NavLink to={path} end={path === '/'} key={path} className={({ isActive }) => [path === '/buat-nota' ? 'bottom-create' : '', isActive ? 'active' : ''].filter(Boolean).join(' ') || undefined} onClick={() => setOpen(false)}><Icon size={21}/><span>{label}</span></NavLink>)}</nav>  </div>
}

