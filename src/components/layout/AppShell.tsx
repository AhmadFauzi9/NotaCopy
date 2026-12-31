import {useViewportLayout} from './useViewportLayout'
import {useBackLayer} from '../ui/useBackLayer'
import {PullToRefresh} from './PullToRefresh'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, FilePlus2, Settings, X } from 'lucide-react'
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
  const bottomNavItems = [navigation[0]!, navigation[1]!, { path: '/buat-nota', label: 'Buat Nota', icon: FilePlus2 }, navigation[2]!, navigation[3]!]
  const activeBottomIndex = bottomNavItems.findIndex(({ path }) => path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(`${path}/`))
  const areaRef=useRef<HTMLDivElement>(null)
  const version=useAppVersion()
  useViewportLayout(areaRef)
  useEffect(()=>{document.documentElement.dataset.theme=settings.preferences.appearance==='Gelap'?'dark':'light'},[settings.preferences.appearance])
  useEffect(()=>setPrintPreferences(settings.preferences),[settings.preferences])
  return <div className="app-shell">
    {open && <button data-action="neutral" className="menu-backdrop" aria-label="Tutup menu" onClick={() => setOpen(false)} />}
    <aside className={`sidebar ${open ? 'is-open' : ''}`}>
      <NavLink to="/" className="brand"><img src="/notacopy-icon.png" alt="" className="w-[34px] h-[34px] mr-2.5 object-contain shrink-0" />Nota<span>Copy</span></NavLink>
      <button data-action="neutral" className="mobile-close" aria-label="Tutup menu" onClick={() => setOpen(false)}><X /></button>
      <div className="shop"><BusinessAvatar className="shop-avatar" profile={settings.businessProfile}/><div><strong>{settings.businessProfile.name || 'Profil usaha'}</strong><small>{settings.businessProfile.category??'Usaha fotokopi & print'}</small></div></div>
      <NavLink to="/buat-nota" className={({ isActive }) => `primary-create !flex items-center justify-center gap-2${isActive ? ' active' : ''}`}><FilePlus2 size={18} aria-hidden="true" /><span>Buat Nota</span></NavLink><p className="nav-caption">RUANG KERJA</p>
      <nav aria-label="Navigasi utama">{navigation.map(({ path, label, icon: Icon }, i) => <div key={path}>{i === 8 && <p className="nav-caption secondary-caption">PREFERENSI</p>}<NavLink to={path} end={path === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><Icon size={19} /><span>{label}</span></NavLink></div>)}</nav>
      <div className="sidebar-bottom"><span className="basic-label">BASIC · {native ? 'Lokal' : 'Prototype'}</span><p>Sederhana untuk usaha Anda.</p><small>NotaCopy v{version}</small></div>
    </aside>
    <PullToRefresh refresh={refresh}/><div ref={areaRef} className="main-area"><header className="topbar"><div className="flex items-center gap-2"><button data-action="neutral" className="mobile-menu" onClick={() => setOpen(true)} aria-label="Buka seluruh menu"><Menu /></button><NavLink to="/" className="brand !m-0 !text-[18px] lg:!hidden"><img src="/notacopy-icon.png" alt="" className="w-8 h-8 mr-2 object-contain shrink-0" />Nota<span>Copy</span></NavLink></div><div className="topbar-right">{!native && <span className="demo-pill"><span />Mode demo</span>}<ThemeToggle/><NavLink to="/pengaturan" className="icon-button navbar-settings" aria-label="Buka Pengaturan"><Settings size={21}/></NavLink><BusinessAvatar className="user-avatar" profile={settings.businessProfile}/></div></header>{error&&<p className="page-content form-error" role="alert">{error}</p>}<main key={loading ? 'loading' : pathname}>{loading?<p className="page-content" role="status">Memuat data lokal…</p>:<Outlet />}</main></div>
    <nav className="bottom-nav" aria-label="Navigasi mobile">{activeBottomIndex >= 0 && <div className="bottom-nav-track" aria-hidden="true"><span className="bottom-nav-indicator" style={{ transform: `translateX(${activeBottomIndex * 100}%)` }} /></div>}{bottomNavItems.map(({path,label,icon:Icon}) => <NavLink to={path} end={path === '/'} key={path} className={({ isActive }) => [path === '/buat-nota' ? 'bottom-create' : '', isActive ? 'active' : ''].filter(Boolean).join(' ') || undefined} onClick={() => setOpen(false)}><Icon size={21}/><span>{label}</span></NavLink>)}</nav>  </div>
}

