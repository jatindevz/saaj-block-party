import {products,picture} from './catalog.js'
const $=id=>document.getElementById(id)
const {sin,cos,PI,min,max,abs}=Math,tau=PI*2
const mix=(a,b,x)=>a+(b-a)*x
const mobile=matchMedia('(max-width:739px)')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const lamp=new Map()
function photo(id){
 if(!lamp.has(id)){
  const img=document.querySelector('.sample[data-id="'+id+'"] img')||new Image();if(!img.src)img.src=picture(id)
  lamp.set(id,img.decode().then(()=>img))
 }
 return lamp.get(id)
}
async function build(canvas){
 const [{model},T]=await Promise.all([import('./tailor.js'),import('./assets/three.js')])
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!context)throw new Error('WebGL unavailable')
 const gl=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,10000)
 camera.position.z=4000
 const time={value:0},gust={value:0},cache=new Map()
 return {
  resize(w,h,budget){
   camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2
   camera.updateProjectionMatrix()
   gl.setDrawingBufferSize(w,h,min(devicePixelRatio,1.5,budget/max(w,h)))
  },
  prepare(id,image,copy){
   const key=id+copy
   if(!cache.has(key)){
    let obj
    if(copy)obj=cache.get(id+0).clone()
    else obj=model(id,image,time,gust)
    const beads=[],ties=[],pendants=[]
    obj.traverse(part=>{
     if(part.userData.swing===0)beads.push(part)
     if(part.userData.hinge)pendants.push(part)
    })
    if(id==='flare')ties.push(...obj.userData.ties)
    obj.userData={beads,ties,pendants}
    scene.add(obj);cache.set(key,obj)
   }
   return cache.get(key)
  },
  draw(parts,t){
   time.value=t;gust.value=.16
   for(const obj of cache.values())obj.visible=false
   for(const p of parts){
    if(!p.obj)continue
    const obj=p.obj
    obj.visible=true
    obj.scale.setScalar(p.size)
    obj.position.set(p.x-camera.right,camera.top-p.y,p.ear?1250:0)
    obj.rotation.set(p.pitch,p.angle,p.roll,'ZXY')
    obj.userData.ties.forEach((o,i)=>{o.rotation.z=.17*sin(2.4*t+i);o.rotation.y=.32*cos(2.1*t+i)})
    obj.userData.pendants.forEach(o=>o.rotation.z=-p.roll*.68+.08*sin(2.15*t))
    obj.userData.beads.forEach((o,i)=>{
     o.rotation.z=-p.roll*.55+.24*sin(t*2.74+i*.72)
     o.rotation.x=.14*sin(t*3+i*.2)
    })
   }
   gl.render(scene,camera)
  }
 }
}
export function viewer(onDetail){
 const area=$('viewport'),page=$('fitting'),display=$('display'),canvas=$('viewer')
 const still=[...$('still').children],moving=$('moving'),zoom=$('zoom'),spin=$('rotate')
 let w,h,engine,items=[],last=0,t=0,focus=0,close=false,paused=reduced.matches,zoomed=false,zoomValue=1
 let cx=0,cy=0,px=0,py=0,active=true,dirty=true,drag=null,spinAngle=0,goal=0,seq=0
 let step=.016,average=.016,selected=[],pos=[],bloom=18
 let budget=1240,slowFrames=0
 try{
  const opt=new URLSearchParams(location.search).get('motion')||localStorage.getItem('saaj:motion')
  if(opt==='on'||opt==='off')paused=opt==='off'
 }catch{}
 function icon(el,id,title){
  el.querySelector('use').setAttribute('href','#'+id)
  el.title=title;el.setAttribute('aria-label',title)
 }
 function motion(){
  icon(moving,paused?'playIcon':'pauseIcon',paused?'Play motion':'Pause motion')
  dirty=true
 }
 motion()
 moving.onclick=()=>{
  paused=!paused
  if(paused){goal=spinAngle;px=py=cx=cy=0;items.forEach(o=>o.start=-100)}
  motion()
  try{localStorage.setItem('saaj:motion',paused?'off':'on')}catch{}
 }
 reduced.addEventListener('change',()=>{paused=reduced.matches;motion()})
 function magnify(on){
  zoomed=on;dirty=true
  icon(zoom,on?'cross':'lens',on?'Zoom out':'Zoom in')
  if(!on)py=px=0
 }
 zoom.onclick=()=>magnify(!zoomed)
 function resize(){
  if(area.hidden)return
  w=area.clientWidth;h=area.clientHeight
  if(w&&h)engine?.resize(w,h,budget)
  dirty=true
 }
 resize();new ResizeObserver(resize).observe(area)
 new IntersectionObserver(([e])=>{active=e.isIntersecting;dirty=true}).observe(area)
 function prepare(){
  const current=++seq
  const order=[selected[0],selected[1],selected[1]]
  const incoming=order.map((id,i)=>({id,i})).filter(({id})=>id)
  const matching=items.filter(o=>order[o.i]===o.id)
  const all=incoming.map(({id,i})=>{
   const kept=matching.find(o=>o.i===i)
   if(kept)return kept
   return {id,i,ear:i>0,start:paused?-100:t,sign:i===1?-1:1}
  })
  items=all
  for(let i=0;i<3;i++){
   const el=still[i];el.hidden=!order[i]
   if(order[i]&&el.getAttribute('src')!==picture(order[i]))el.src=picture(order[i])
  }
  if(items.some(o=>!o.obj))display.classList.remove('ready')
  dirty=true
  if(!engine)return
  Promise.all(items.map(o=>photo(o.id))).then(images=>{
   if(seq!==current)return
   items.forEach((o,i)=>{o.obj=engine.prepare(o.id,images[i],o.i===2?1:0)})
   dirty=true
  }).catch(fail)
 }
 function fail(error){
  console.warn('Using the lighter product view.',error.message)
  engine=null;display.classList.remove('ready');dirty=true
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail(new Error('Context lost'))})
 canvas.addEventListener('webglcontextrestored',()=>location.reload())
 if(window.WebGL2RenderingContext)build(canvas).then(result=>{engine=result;resize();prepare()}).catch(fail)
 function set(a,b,closer){
  const same=a===selected[0]&&b===selected[1]
  if(same&&close===closer)return
  if(a!==selected[0]||!a||!selected[0]||closer!==close){goal=spinAngle=0;magnify(false)}
  if(!same){
   bloom+=a!==selected[0]?51:15
   $('flower').style.transform='translate(-50%,-50%) rotate('+bloom+'deg)'
  }
  close=closer;selected=[a,b]
  if(paused||!items.length)focus=close||!a?1:0
  page.style.setProperty('--back',products[close||!a?b:a].shade)
  if(!same)prepare()
  dirty=true
 }
 // Rotate the garment and both pendants from the same gesture. Direct dragging
 // is independent of the automatic animation, including in reduced motion.
 spin.onclick=()=>{goal=tau*(1+Math.floor((spinAngle+.84)/tau));dirty=true}
 area.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){goal+=e.key==='ArrowLeft'?-.38:.38;e.preventDefault()}
  if(e.key==='Enter'){spin.click();e.preventDefault()}
  if(e.key==='Escape')magnify(false)
 }
 area.onpointerdown=e=>{
  if(e.button!==0)return
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:spinAngle}
  area.setPointerCapture(e.pointerId);area.classList.add('grip')
 }
 area.onpointermove=e=>{
  if(e.pointerType==='mouse'||zoomed){
   const rect=area.getBoundingClientRect()
   px=(e.clientX-rect.left)/w-.5;py=(e.clientY-rect.top)/h-.5
  }
  if(drag&&drag.id===e.pointerId){
   goal=spinAngle=drag.from+(e.clientX-drag.x)*tau/(w*.73)
  }
  dirty=true
 }
 area.onpointerup=e=>{
  if(!drag)return
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
   const rect=area.getBoundingClientRect()
   const hit=pos.find(o=>o.ear&&Math.hypot(e.clientX-rect.left-o.x,e.clientY-rect.top-o.y)<o.size*.5)
   if((hit||close)&&selected[0]&&selected[1])onDetail()
   else magnify(!zoomed)
  }
  drag=null;area.classList.remove('grip');dirty=true
 }
 area.onlostpointercapture=()=>{drag=null;area.classList.remove('grip')}
 area.onpointerleave=()=>{px=py=0;dirty=true}
 function frame(now){
  requestAnimationFrame(frame)
  if(area.hidden||!active||document.hidden||document.querySelector('dialog[open]')){last=now;return}
  const dt=min(.125,(now-last)/1000)
  if(!dirty&&dt<step-.002)return
  const target=close||!selected[0]?1:0,z=zoomed?1.57:1
  const busy=abs(goal-spinAngle)>.001||abs(target-focus)>.001||abs(z-zoomValue)>.001
  if(!dirty&&!busy&&paused){last=now;return}
  last=now;dirty=false
  if(!paused){
   t+=dt;average=mix(average,dt,.12)
   step=average>.060?.05:average>.029?.032:.016
   // Lower the render resolution on slow GPUs, keeping UI and photos sharp.
   if(engine&&display.classList.contains('ready')&&budget>560){
    slowFrames=dt>.072?slowFrames+1:0
    if(slowFrames>=5){
     slowFrames=0
     budget=max(560,Math.round(max(canvas.width,canvas.height)*.72))
     engine.resize(w,h,budget)
    }
   }
  }
  const ease=1-Math.exp(-dt*9)
  if(!drag)spinAngle+=Math.sign(goal-spinAngle)*min(dt*4.85,abs(goal-spinAngle)*ease)
  cx=mix(cx,paused&&!zoomed?0:px,ease);cy=mix(cy,paused&&!zoomed?0:py,ease)
  focus=mix(focus,target,paused?1:ease);zoomValue=mix(zoomValue,z,paused?1:ease)
  const m=mobile.matches,midX=w*.5,midY=m?(h-49)*.50:h*.492
  const limit=selected[0]==='sorbet'? .59:selected[0]==='saffron'?.675:.795
  const length=min(m?h-71:h*.728,w*(selected[1]?limit:limit*1.15))
  const metalSize=min(w*(selected[0]==='sorbet'?.204:.229),h*.245),large=min(w*.47,h*.565)
  const live=engine&&items.length&&items.every(o=>o.obj)
  pos=items.map(o=>{
   const {id,ear,sign:s}=o,phase=t*1.47+o.i*2.8
   const entry=paused?0:(1-clamp01((t-o.start)/(ear?1.03:.87)))**3
   let x=midX,y=midY,size=length,roll=0,angle=0
   const sway=sin(phase)
   if(!ear){
    x+=w*(id==='flare'?-.026:id==='kurti'?-.023:0)+length*.013*cos(phase)
    y+=length*.016*sway+h*focus*.62
    x+=entry*w*.72
    angle=.31*sway+cx*.53+spinAngle+entry*2.65
    roll=.052*cos(.76*phase)-.052-.37*entry
    if(id==='kurti')roll+=.075
    if(id==='sorbet')size*=1.04
    size*=1-focus
   }else{
    size=mix(metalSize,large,focus)
    const shift=selected[0]==='sorbet'?.381:selected[0]==='kurti'?.373:.354
    x+=s*mix(w*shift,large*.48,focus)+s*entry*w*.48+size*.055*sin(phase*.89)
    y-=s*mix(length*(s<0&&selected[0]==='kurti'?.104:selected[0]==='sorbet'?(s>0?.325:.16):.218),large*.055,focus)+size*.067*cos(phase)+h*entry*.47
    roll=s*.21*(1-.58*focus)+.117*sway+s*entry*1.51
    angle=spinAngle*.999+.48*cos(phase*.83)+cx*.83+s*entry*4
   }
   x=midX+(x-midX)*zoomValue-(zoomValue-1)*w*cx*.83
   y=midY+(y-midY)*zoomValue-(zoomValue-1)*h*cy*.87
   size*=zoomValue
   const pitch=-.056*sin(phase*1.1)-cy*.24
   if(!live){
    const img=still[o.i]
    img.style.cssText='height:'+size*(id==='kurti'?1.14:id==='flare'?1.055:1)+'px;left:'+x+'px;top:'+y+'px;transform:translate(-50%,-50%) rotateZ('+(-roll)+'rad) rotateY('+angle+'rad) rotateX('+pitch+'rad)'
   }
   return {...o,x,y,size,angle,pitch,roll}
  })
  if(live){
   engine.draw(pos.filter(o=>o.size>.8),t)
   display.classList.add('ready')
  }
 }
 requestAnimationFrame(frame)
 return {set,resize,get paused(){return paused}}
}
function clamp01(n){return max(0,min(1,n))}
