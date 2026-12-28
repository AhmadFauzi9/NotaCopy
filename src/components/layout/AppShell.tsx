import {PullToRefresh} from './PullToRefresh'
import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Printer, Menu, Plus, Settings, X } from 'lucide-react'
import { navigation } from '../../features/navigation/navigation'
import { useDemo } from '../../state/demo-context'
import { BusinessAvatar } from './BusinessAvatar'
export function AppShell() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [year] = useState(() => new Date().getFullYear())
  const { native, error, loading, settings, refresh } = useDemo()
  return <div className="app-shell">
    {open && <button className="menu-backdrop" aria-label="Tutup menu" onClick={() => setOpen(false)} />}
    <aside className={`sidebar ${open ? 'is-open' : ''}`}>
      <NavLink to="/" className="brand"><span className="brand-mark"><Printer size={23} /></span>Nota<span>Copy</span></NavLink>
      <button className="mobile-close" aria-label="Tutup menu" onClick={() => setOpen(false)}><X /></button>
      <div className="shop"><BusinessAvatar className="shop-avatar" profile={settings.businessProfile}/><div><strong>{settings.businessProfile.name || 'Profil usaha'}</strong><small>Usaha fotokopi & print</small></div></div>
      <NavLink to="/buat-nota" className="primary-create">+ Buat Nota</NavLink><p className="nav-caption">RUANG KERJA</p>
      <nav aria-label="Navigasi utama">{navigation.map(({ path, label, icon: Icon }, i) => <div key={path}>{i === 8 && <p className="nav-caption secondary-caption">PREFERENSI</p>}<NavLink to={path} end={path === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><Icon size={19} /><span>{label}</span></NavLink></div>)}</nav>
      <div className="sidebar-bottom"><span className="basic-label">BASIC · {native ? 'Lokal' : 'Prototype'}</span><p>Sederhana untuk usaha Anda.</p><small>NotaCopy v0.1.0</small></div>
    </aside>
    <PullToRefresh refresh={refresh}/><div className="main-area"><header className="topbar"><div className="flex items-center gap-3"><button className="mobile-menu" onClick={() => setOpen(true)} aria-label="Buka seluruh menu"><Menu /></button><span className="navbar-brand">NotaCopy</span></div><div className="topbar-right">{!native && <span className="demo-pill"><span />Mode demo</span>}<NavLink to="/pengaturan" className="icon-button navbar-settings" aria-label="Buka Pengaturan"><Settings size={21}/></NavLink><BusinessAvatar className="user-avatar" profile={settings.businessProfile}/></div></header>{error&&<p className="page-content form-error" role="alert">{error}</p>}<main key={loading ? 'loading' : pathname}>{loading?<p className="page-content" role="status">Memuat data lokal…</p>:<Outlet />}</main><footer className="page-footer"><span>© {year} NotaCopy</span><span>{native ? 'Data tersimpan di perangkat' : 'Data fiktif · Dalam memori'}</span></footer></div>
    <nav className="bottom-nav" aria-label="Navigasi mobile">{[navigation[0]!, navigation[1]!, {path:'/buat-nota',label:'Buat Nota',icon:Plus}, navigation[2]!,navigation[3]!].map(({path,label,icon:Icon}) => <NavLink to={path} end={path === '/'} key={path} className={path === '/buat-nota' ? 'bottom-create' : undefined} onClick={() => setOpen(false)}><Icon size={21}/><span>{label}</span></NavLink>)}</nav>  </div>
}

