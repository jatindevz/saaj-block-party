
import {shoppingPoints} from './hotspots.js'
const stage=document.querySelector('#stage'), journey=document.querySelector('#journey')
const points=shoppingPoints(stage)
const titles=[...document.querySelectorAll('.titles>*')], parts=[...document.querySelectorAll('[data-part]')]
const posters=[...document.querySelectorAll('#poster img')], canvas=document.querySelector('#models')
const cart=document.querySelector('#shop'), advance=document.querySelector('#advance'), counter=document.querySelector('#current')
cart.onclick=()=>{
 const options=new URLSearchParams({kurti:stage.dataset.design==='flare'?'flare':'kurti',pair:'earring'})
 if(cart.dataset.shop==='earring')options.set('only','earrings')
 location.assign('/shop-the-look?'+options)
}
const prefers=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=n=>Math.min(1,Math.max(0,n)),mix=(a,b,t)=>a+(b-a)*t
const smooth=(x,a=0,b=1)=>{let n=clamp((x-a)/(b-a));return n*n*(3-2*n)}
const gold=[255,188,6],blue=[8,17,175],pink=[255,177,202], milk=[255,245,219]
const rgb=(a,b,t)=>'rgb('+a.map((c,i)=>Math.round(mix(c,b[i],t))).join(',')+')'
let w,h,narrow,span,renderer,screen=-1,dirty=true,active=true,progress=-1,scrollToPos=0,drawTime=0,then=0
let mx=0,my=0,targetX=0,targetY=0
const spinner=document.querySelector('#spin'), petals=document.querySelector('#bloom')
let spin=0,goal=0,grab=null,inertia=0
const motion=document.querySelector('#motion')
let paused=prefers.matches
try{
 const choice=new URLSearchParams(location.search).get('motion')||localStorage.getItem('saaj:motion')
 if(['on','off'].includes(choice))paused=choice==='off'
}catch{}
function syncMotion(){
 const label=paused?'Play motion':'Pause motion'
 motion.setAttribute('aria-label',label)
 motion.title=label
 stage.classList.toggle('paused',paused)
 dirty=true
}
function setMotion(play){
 paused=!play
 try{localStorage.setItem('saaj:motion',paused?'off':'on')}catch{}
 if(!play){spin=goal=0;drawTime=0;targetX=targetY=0}
 syncMotion()
}
motion.onclick=()=>setMotion(paused)
syncMotion()
const reduce=()=>paused
const tau=Math.PI*2
function rotateOnce(){
 if(paused)setMotion(true);goal=tau*(1+Math.round(spin/tau));inertia=0;dirty=true
}
spinner.onclick=rotateOnce
stage.addEventListener('pointerdown',e=>{
 if(e.target.closest('button:not(.hotspot),a,header,.film-controls') || e.button!==0)return
 const pin=e.target.closest('.hotspot')
 grab={id:e.pointerId,x:e.clientX,y:e.clientY,s:spin,time:performance.now(),last:e.clientX,pin}
 // A short press belongs to the button. A drag starting there still spins the scene.
 if(pin){pin.setPointerCapture(e.pointerId);return}
 stage.setPointerCapture(e.pointerId)
 stage.classList.add('turning')
})
stage.addEventListener('pointermove',e=>{
 if(!grab||grab.id!==e.pointerId)return
 const delta=e.clientX-grab.x
 if(grab.pin){
  if(Math.hypot(delta,e.clientY-grab.y)<7)return
  stage.setPointerCapture(e.pointerId)
  stage.classList.add('turning')
  grab.pin=null
  grab.dragged=true
 }
 if(Math.abs(delta)>4){
  const now=performance.now()
  const radians=tau/Math.min(.72*w,h*.85)
  inertia=(e.clientX-grab.last)/Math.max(12,now-grab.time)*radians*120
  grab.last=e.clientX;grab.time=now
  goal=spin=grab.s+delta*radians
  dirty=true
 }
})
function drop(e){
 if(!grab||grab.id!==e.pointerId)return
 if(grab.pin){grab=null;return}
 const tap=!grab.dragged&&Math.hypot(grab.x-e.clientX,grab.y-e.clientY)<5
 stage.classList.remove('turning')
 grab=null
 if(tap&&e.type==='pointerup')rotateOnce()
 else {goal=tau*Math.round((spin+Math.max(-3,Math.min(3,inertia)))/tau);dirty=true}
 inertia=0
}
stage.addEventListener('pointerup',drop)
stage.addEventListener('pointercancel',drop)
const sizes=[[.366,.339],[.303,.404],[.334,.345]]
function measure(){
 w=stage.clientWidth;h=stage.clientHeight;narrow=w/h<10/11
 span=journey.offsetHeight-h*1.22
 titles.forEach((el,i)=>[...el.children].forEach((s,j)=>{
  const width=narrow?Math.min(.94*w,1.03*h*(i===1&&j===0?.78:1))*(i===1&&j===0?.78:1):w*(i===0&&j===1&&w/h<1.49?.309:sizes[i][j])
  const height=narrow?Math.min(.195*h,.45*w):i===1?Math.min(.287*h,w*.216):Math.min(.305*h,w*.217)
  s.zoomX=width/s.offsetWidth;s.zoomY=height/s.offsetHeight
 }))
 points.resize(w);renderer?.resize(w,h);dirty=true;onScroll()
}
function onScroll(){
 document.documentElement.classList.toggle('past-film',journey.getBoundingClientRect().bottom<90)
 scrollToPos=clamp(-journey.getBoundingClientRect().top/span)*2;dirty=true}
window.addEventListener('resize',measure)
window.addEventListener('scroll',onScroll,{passive:true})
window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){targetX=e.clientX/w-.5;targetY=e.clientY/h-.5}})
document.documentElement.addEventListener('pointerleave',()=>{targetX=targetY=0})
function go(i){
 window.scrollTo({top:journey.offsetTop+(i>2?journey.offsetHeight:span*i/2),behavior:reduce()?'instant':'smooth'})
}
parts.forEach((btn,i)=>btn.onclick=()=>go(i))
advance.onclick=()=>go(screen+1)
new IntersectionObserver(([v])=>{active=v.isIntersecting;dirty=true}).observe(stage)
prefers.addEventListener('change',()=>{paused=prefers.matches;syncMotion()})
measure();document.fonts.ready.then(measure)
function textState(q){
 const ix=Math.round(q)
 if(ix!==screen){
  screen=ix;counter.textContent='0'+(ix+1)
  parts.forEach((b,i)=>b.setAttribute('aria-pressed',i===ix))
  cart.textContent=['Shop the look','Shop the look','Shop earrings'][ix]
  cart.dataset.shop=['both','both','earring'][ix]
  advance.querySelector('span').textContent=ix===2?'See the look':'Scroll to explore'
 }
 const t=smooth(q,.22,.74),r=smooth(q,1.27,1.8)
 const fill=q<1?t:r
 const base=q<1?rgb(gold,blue,smooth(fill,.62,.96)):rgb(blue,pink,smooth(fill,.62,.96))
 petals.style.color=q<1?'#0811af':'#ffb1ca'
 petals.style.transform='translate(-50%,-50%) scale('+fill*1.86+') rotate('+(-43+fill*67)+'deg)'
 petals.style.visibility=fill>.01&&fill<.97?'visible':'hidden'
 stage.style.setProperty('--spin',q>.53&&q<1.56?'#fff5db':'#0811af')
 stage.style.setProperty('--base',base)
 document.documentElement.style.setProperty('--stage-ink',q>.565&&q<1.605?'#fff5db':'#0811af')
 stage.style.setProperty('--ink',q>.565&&q<1.605?'#fff5db':'#0811af')
 titles.forEach((title,i)=>{
  let off=q-i,opacity=1-smooth(Math.abs(off),.155,.455)
  title.style.opacity=opacity
  if(opacity) [...title.children].forEach((s,j)=>{
   const shift=(j===0?-1:1)*smooth(Math.abs(off),0,.78)*(narrow?55:95)
   s.style.transform='translate('+(-50+shift)+'%, -50%) scale('+s.zoomX+','+s.zoomY+')'
  })
 })
}
function poses(q,time){
 const lift=smooth(q,.012,.97),release=smooth(q,1.24,1.95),sweep=Math.sin(lift*Math.PI), swing=Math.sin(release*Math.PI)
 const m=narrow, breeze=Math.sin(time*1.37), wag=Math.sin(time*1.13+.6)
 const travel=Math.sin(tau*lift)
 const opening=reduce()?0:1-smooth(time,0,1.35)
 // Two entirely separate garments pass one another. A staggered entrance lets
 // the visitor hold both silhouettes on screen by pausing the scroll halfway.
 const leave=smooth(q,.51,.88), enter=smooth(q,.19,.52),settle=smooth(q,.52,.96)
 const orbit=tau*smooth(q,.01,.50)
 const firstSize=m?Math.min(h*.493,w*.926):Math.min(h*(h<520?.70:.793),w*.61)
 const widthLimit=m?Math.min(h*.486,w*.88):Math.min(h*(h<520?.69:.78),w*.525)
 const duet=smooth(q,.09,.49)
 const firstX=m?.5:w/h<1.49?.464:.493
 const sceneX=m?.51:.702
 const items=[{
  x:w*(mix(firstX,m?.274:.272,duet)-.74*leave+.018*wag)+mx*13,
  y:h*(.465-.098*leave+.018*breeze-.075*sweep-(m?.04:0)*duet)+my*9,
  size:mix(firstSize,Math.min(firstSize*.84,w*.507),duet)*(1-.75*leave),
  yaw:mx*.54+orbit+spin+.40*breeze-1.33*opening+leave*2.66,
  pitch:my*.23+.085*wag+.082*sweep,
  roll:-.025+.061*wag+.135*travel+.096*duet+.32*leave,
  depth:0, gust:.14+.66*sweep,visible:leave<.99
 }]
 for(let j=0;j<2;j++){
  const side=j?1:-1
  const away=smooth(q,j?.04:.10,j?.66:.74), come=smooth(q,j?1.08:.99,j?1.87:1.80)
  const e=Math.sin(Math.PI*come)
  const x0=m?(j?.868:.139):(j?.765:.135), y0=m?(j?.31:.606):(j?.211:.732)
  const startSize=m?Math.min(.157*h,.318*w):Math.min(h*(j?.303:.293),.198*w)
  const endSize=m?Math.min(h*.369,w*.709):Math.min(h*.645,w*.385)
  const sz=mix(startSize,endSize*(j?.91:1),come)+startSize*(.4*Math.sin(Math.PI*away)+.55*e)
  let x=mix(x0,j?1.21:-.21,away), y=mix(y0,j?-.16:1.16,away)
  x=mix(x,m?.5+side*.19:.5+side*.106,come)-side*.063*e
  y=mix(y,m?.457+side*.068:.466-side*.048,come)-side*e*.089
  // Separate entrances give the drops a slight lead and follow. They retrace the
  // wider arcs under scroll, meeting again in the close-up.
  const intro=reduce()||q>.18?1:smooth(time,j?.08:0,j?1.26:1.05)
  x+=side*(1-intro)*.36
  y+=(1-intro)*side*.27
  const yaw=spin+side*2.24*(1-intro)+(j?.32:-.26)+.17*Math.sin(1.32*time+2.1*j)-.3*mx+side*(away*2.85+come*3.43)
  const roll=side*(1-intro)*1.6+(j?.36:-.39)+.11*Math.sin(1.56*time+j)-side*(1.33*away+e*.81-.98*come)-side*.27*come
  items.push({x:w*x+mx*19+(m?3:8)*Math.sin(time+j*5),y:h*y+(m?4:8)*Math.sin(time*1.48+j*3)-my*18,size:sz,
   yaw,roll,pitch:Math.sin(time*1.19+j)*.14+side*e*.55,
   depth:j?-1:1,gust:e,visible:away<1||come>0})
 }
 const turn=smooth(q,.44,.961)
 items.push({
  x:w*(mix(1.4,m?.72:.718,enter)+(sceneX-(m?.72:.718))*settle-.076*Math.sin(turn*Math.PI)-(sceneX+.23)*release-.012*wag)+mx*12,
  y:h*(.465+.016*wag-.03*release+.09*(1-settle)+(m?.08:0)*(1-settle))+my*10,
  size:mix(Math.min(widthLimit*.84,w*.50),widthLimit,settle)*(1-.69*release),
  yaw:spin+mx*.38-.34*breeze-tau*turn-1.2*(1-enter)+4.73*release,
  pitch:-.07*wag+my*.18-.09*swing,
  roll:.07*wag+.04*settle-.28*(1-enter)-.13*Math.sin(turn*Math.PI)+.45*release,
  depth:-.23, gust:.16+.83*Math.sin(turn*Math.PI)+.65*swing,
  visible:enter>.012&&release<.99
 })
 return items
}
function draw(now){
 requestAnimationFrame(draw)
 if(!active||document.hidden||document.querySelector('dialog[open]')){then=now;return}
 const still=reduce(),dt=then?Math.min(120,now-then):16
 if(!grab&&Math.abs(spin-goal)>.001){
  const delta=goal-spin
  spin+=Math.sign(delta)*Math.min(.006*dt,Math.abs(delta)*(1-Math.exp(-dt/125)))
  dirty=true
 }
 const aiming=drawTime>=1.35&&points.aiming()&&!grab&&progress===scrollToPos
 if(!dirty&&(still||aiming||dt<15))return
 then=now
 const ease=1-Math.exp(-dt/85)
 mx=still?0:mix(mx,targetX,ease);my=still?0:mix(my,targetY,ease)
 if(!still)drawTime+=dt*.001
 let q=still?Math.round(scrollToPos):progress<0?scrollToPos:mix(progress,scrollToPos,1-Math.exp(-dt/103))
 if(Math.abs(q-scrollToPos)<.0005&&!still)q=scrollToPos
 if(dirty||q!==progress)textState(q)
 progress=q;dirty=false
 const list=poses(q,drawTime)
 const focus=list[[0,3,1][screen]]
 // Keep the accessible direct-manipulation control centred on the moving object.
 spinner.style.setProperty('--angle',focus.yaw+'rad')
 const what=screen===2?'Spin the earrings':'Spin the kurti'
 if(spinner.getAttribute('aria-label')!==what)spinner.setAttribute('aria-label',what)
 const design=screen===1?'flare':'kurti'
 if(stage.dataset.design!==design)stage.dataset.design=design
 if(renderer)renderer.render(list,drawTime)
 else posters.forEach((img,i)=>{
  const p=list[i]
  img.style.display=p.visible?'block':'none';if(!p.visible)return
  img.style.height=p.size*(i===3?1.055:i?1.025:1.14)+'px'
  img.style.left=p.x+'px';img.style.top=p.y+'px'
  img.style.transform='translate(-50%,-50%) perspective(1300px) rotateZ('+(-p.roll)+'rad) rotateY('+p.yaw+'rad)'
 })
 points.place(list,w,!!renderer)
}
requestAnimationFrame(draw)
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();renderer=null;stage.classList.remove('ready');dirty=true})
canvas.addEventListener('webglcontextrestored',()=>location.reload())
async function init(){
 if(!window.WebGL2RenderingContext)return
 const {createScene}=await import('./studio.js')
 await Promise.all(posters.map(p=>p.decode()))
 const studio=createScene(canvas,posters)
 studio.resize(w,h)
 studio.render(poses(Math.max(0,progress),drawTime),drawTime)
 renderer=studio;stage.classList.add('ready');dirty=true
}
init().catch(e=>console.warn('Using the lightweight lookbook:',e.message))
