export interface VisibleViewport { top:number; bottom:number; height:number }
export interface VerticalBox { top:number; bottom:number }

/** Layout viewport and keyboard/pinch visual viewport use the same client coordinates. */
export function visibleViewport(layoutHeight:number,visual?:{height:number;offsetTop:number}|null):VisibleViewport {
 const height=Math.max(1,layoutHeight)
 const top=visual&&visual.height>0?Math.max(0,Math.min(height-1,visual.offsetTop)):0
 const bottom=visual&&visual.height>0?Math.max(top+1,Math.min(height,top+visual.height)):height
 return{top,bottom,height:bottom-top}
}

/** Reserve the union of bottom obstructions, not a sum that counts overlapping bars twice. */
export function viewportObstructions(layoutHeight:number,viewport:VisibleViewport,bottomBars:VerticalBox[],topBars:VerticalBox[]){
 const visible=(r:VerticalBox)=>r.bottom>r.top&&r.bottom>viewport.top&&r.top<viewport.bottom
 const bottom=Math.min(viewport.bottom,...bottomBars.filter(visible).map(r=>Math.max(viewport.top,r.top)))
 const top=Math.max(viewport.top,...topBars.filter(r=>visible(r)&&r.top<=viewport.top+1).map(r=>Math.min(viewport.bottom,r.bottom)))
 return{top,bottom,bottomSpace:Math.max(0,Math.ceil(layoutHeight-bottom)),topSpace:Math.max(0,Math.ceil(top))}
}
