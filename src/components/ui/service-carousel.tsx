import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { adjacentCarouselOffset } from '../../lib/carouselStep'

/** Navigasi daftar kartu; menggeser tidak memilih atau menambah layanan. */
export function ServiceCarousel({children,className='',label}:{children:ReactNode;className?:string;label:string}) {
 const track=useRef<HTMLDivElement>(null)
 const destination=useRef<number|null>(null)
 const [edges,setEdges]=useState({overflow:false,start:true,end:true})
 useEffect(()=>{
  const element=track.current
  if(!element)return
  const update=()=>setEdges({overflow:element.scrollWidth>element.clientWidth+2,start:element.scrollLeft<=2,end:element.scrollLeft+element.clientWidth>=element.scrollWidth-2})
  const resetDestination=()=>{destination.current=null}
  update()
  const observer=new ResizeObserver(()=>{resetDestination();update()})
  observer.observe(element)
  for(const child of element.children)observer.observe(child)
  element.addEventListener('scroll',update,{passive:true})
  element.addEventListener('scrollend',resetDestination)
  element.addEventListener('pointerdown',resetDestination,{passive:true})
  element.addEventListener('wheel',resetDestination,{passive:true})
  return()=>{observer.disconnect();element.removeEventListener('scroll',update);element.removeEventListener('scrollend',resetDestination);element.removeEventListener('pointerdown',resetDestination);element.removeEventListener('wheel',resetDestination);resetDestination()}
 },[children])
 const scroll=(direction:-1|1)=>{
  const element=track.current
  if(!element||!element.firstElementChild)return
  const first=element.firstElementChild.getBoundingClientRect().left
  const starts=Array.from(element.children,child=>child.getBoundingClientRect().left-first)
  const left=adjacentCarouselOffset(destination.current??element.scrollLeft,starts,Math.max(0,element.scrollWidth-element.clientWidth),direction)
  destination.current=left
  element.scrollTo({left,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 return <div className="service-carousel">
  <div ref={track} className={`service-card-grid ${className}`} aria-label={label}>{children}</div>
  {edges.overflow&&<><button data-action="neutral" type="button" className="service-carousel-nav service-carousel-prev" aria-label={`Geser ${label.toLowerCase()} ke kiri`} disabled={edges.start} onClick={()=>scroll(-1)}><ChevronLeft size={18}/></button><button data-action="neutral" type="button" className="service-carousel-nav service-carousel-next" aria-label={`Geser ${label.toLowerCase()} ke kanan`} disabled={edges.end} onClick={()=>scroll(1)}><ChevronRight size={18}/></button></>}
 </div>
}
