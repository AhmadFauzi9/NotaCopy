export function inspectActions(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const context=canvas.getContext('2d',{willReadFrequently:true})
 const colorCache=new Map(),backgroundCache=new WeakMap()
 const rgba=s=>{if(colorCache.has(s))return colorCache.get(s);context.clearRect(0,0,1,1);context.fillStyle=s;context.fillRect(0,0,1,1);const v=context.getImageData(0,0,1,1).data,result=[v[0],v[1],v[2],v[3]/255];colorCache.set(s,result);return result}
 const over=(f,b)=>[...f.slice(0,3).map((n,i)=>n*f[3]+b[i]*(1-f[3])),1]
 const lum=c=>c.slice(0,3).map(n=>{const v=n/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)
 const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05)
 const bg=e=>{if(!e)return[255,255,255,1];if(backgroundCache.has(e))return backgroundCache.get(e);const result=over(rgba(getComputedStyle(e).backgroundColor),bg(e.parentElement));backgroundCache.set(e,result);return result}
 return [...document.querySelectorAll('button,a[href],summary,[role="button"],[role="option"],[role="menuitem"],label:has(input[type="radio"]),label:has(input[type="checkbox"])')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('.receipt-print-root')).map(e=>{
  const s=getComputedStyle(e),r=e.getBoundingClientRect(),own=rgba(s.backgroundColor),parent=bg(e.parentElement)
  const brightness=Number(s.filter.match(/brightness\(([\d.]+)\)/)?.[1]??1),filtered=c=>[...c.slice(0,3).map(v=>Math.min(255,v*brightness)),c[3]]
  const surface=filtered(over(own,parent)),text=filtered(over(rgba(s.color),over(own,parent))),border=filtered(rgba(s.borderTopColor)),outline=rgba(s.outlineColor)
  const icons=[...e.querySelectorAll('svg,i')].filter(icon=>icon.getClientRects().length).map(icon=>{const ink=filtered(rgba(getComputedStyle(icon).color)),surface=filtered(bg(icon));return{classes:icon.getAttribute('class'),contrast:contrast(ink,surface),ink,surface}})
  return{tag:e.tagName,label:e.getAttribute('aria-label')??e.textContent.trim().replace(/\s+/g,' ').slice(0,100),classes:typeof e.className==='string'?e.className:'',intent:e.dataset.action??null,disabled:e.matches(':disabled,[aria-disabled="true"]'),background:s.backgroundColor,effectiveBackground:surface,parentBackground:parent,text:s.color,textContrast:contrast(text,surface),surfaceContrast:contrast(surface,parent),borderContrast:contrast(border,parent),focusContrast:contrast(outline,parent),surfaceDistance:Math.hypot(...surface.slice(0,3).map((v,i)=>v-parent[i])),transparent:own[3]<.99,opacity:s.opacity,radius:s.borderRadius,padding:s.padding,outline:s.outline,filter:s.filter,rect:{x:r.x,y:r.y,width:r.width,height:r.height},icon:e.querySelector('svg')?.getAttribute('class')??null,icons}
 })
}
