import {ArrowLeft} from 'lucide-react'
import {useLocation,useNavigate} from 'react-router-dom'
import {Button} from './button'

/** Kembali di dalam riwayat aplikasi; tautan langsung memakai tujuan aman. */
export function PageBackButton({fallback='/'}:{fallback?:string}){
 const navigate=useNavigate(),location=useLocation()
 const hasPrevious=typeof window.history.state?.idx==='number'&&window.history.state.idx>0
 const atFallback=location.pathname+location.search===fallback
 return <Button variant="outline" className="header-back-icon page-back-button" aria-label="Kembali" title="Kembali" disabled={!hasPrevious&&atFallback} onClick={()=>hasPrevious?navigate(-1):navigate(fallback)}><ArrowLeft size={18}/></Button>
}
