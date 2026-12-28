// Positions in the local XY plane of the two bodices and the silver petals.
// Keep the same order as poses() and #poster, with both drops sold as one pair.
const anchors=[[.128,-.012],[-.105,-.14],[.105,-.14],[.064,-.086]]
function project(p,i,webgl){
 const [u,v]=anchors[i]
 // Match the orthographic ZXY rotation in studio.js. The poster uses only ZY.
 const x=u*Math.cos(p.yaw)
 const y=webgl?v*Math.cos(p.pitch)+u*Math.sin(p.yaw)*Math.sin(p.pitch):v
 const c=Math.cos(p.roll),s=Math.sin(p.roll)
 return {x:Math.round(p.x+p.size*(x*c-y*s)),y:Math.round(p.y-p.size*(x*s+y*c))}
}

export function shoppingPoints(stage){
 const pins=[...stage.querySelectorAll('.hotspot')]
 let hovering=false,focused=false,top=0,bottom=0
 const layer=stage.querySelector('.hotspots')
 layer.addEventListener('pointerenter',e=>{hovering=e.pointerType==='mouse'})
 layer.addEventListener('pointerleave',()=>{hovering=false})
 layer.addEventListener('focusin',e=>{focused=e.target.matches(':focus-visible')})
 layer.addEventListener('focusout',()=>{focused=false})

 function resize(w){
  layer.style.setProperty('--stage-width',w+'px')
  top=document.querySelector('.homeMast')?.offsetHeight||0
  bottom=stage.querySelector('.film-controls').offsetTop
 }
 function place(parts,w,webgl){
  const placed=[]
  // Prioritise the kurtis when several pieces pass one another.
  for(const i of [0,3,1,2]){
   const pin=pins[i],p=parts[i]
   const point=project(p,i,webgl)
   // Leave room for the entire hit area when the petals bob near the controls.
   const x=Math.min(w-22,Math.max(22,point.x))
   const y=Math.min(bottom-22,Math.max(top+22,point.y))
   const hidden=!p.visible||point.x<12||point.x>w-12||point.y<top-6||point.y>bottom+6||
     placed.some(a=>Math.hypot(a.x-x,a.y-y)<48)
   if(pin.hidden!==hidden)pin.hidden=hidden
   if(hidden)continue
   placed.push({x,y})
   pin.style.setProperty('--x',x+'px')
   pin.style.setProperty('--y',y+'px')
   pin.classList.toggle('label-below',y<top+65)
  }
  // A single tab stop for the pair even when both earrings are on screen.
  const second=pins[1].hidden?0:-1
  if(pins[2].tabIndex!==second)pins[2].tabIndex=second
 }
 return {resize,place,aiming:()=>hovering||focused}
}
