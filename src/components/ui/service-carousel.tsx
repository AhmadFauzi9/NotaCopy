import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

/** Navigasi daftar kartu; menggeser tidak memilih atau menambah layanan. */
export function ServiceCarousel({children,className='',label}:{children:ReactNode;className?:string;label:string}) {
 const track=useRef<HTMLDivElement>(null)
 const [edges,setEdges]=useState({overflow:false,start:true,end:true})
 useEffect(()=>{
  const element=track.current
  if(!element)return
  const update=()=>setEdges({overflow:element.scrollWidth>element.clientWidth+2,start:element.scrollLeft<=2,end:element.scrollLeft+element.clientWidth>=element.scrollWidth-2})
  update()
  const observer=new ResizeObserver(update)
  observer.observe(element)
  for(const child of element.children)observer.observe(child)
  element.addEventListener('scroll',update,{passive:true})
  return()=>{observer.disconnect();element.removeEventListener('scroll',update)}
 },[children])
 const scroll=(direction:number)=>track.current?.scrollBy({left:direction*Math.max(162,track.current.clientWidth*.75),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 return <div className="service-carousel">
  <div ref={track} className={`service-card-grid ${className}`} aria-label={label}>{children}</div>
  {edges.overflow&&<><button type="button" className="service-carousel-nav service-carousel-prev" aria-label={`Geser ${label.toLowerCase()} ke kiri`} disabled={edges.start} onClick={()=>scroll(-1)}><ChevronLeft size={18}/></button><button type="button" className="service-carousel-nav service-carousel-next" aria-label={`Geser ${label.toLowerCase()} ke kanan`} disabled={edges.end} onClick={()=>scroll(1)}><ChevronRight size={18}/></button></>}
 </div>
}
