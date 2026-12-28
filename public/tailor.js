import * as T from './assets/three.js'
import {spline,sections,add,tex,garment,anarkali,jewellery} from './studio.js'
const {sin,cos,PI}=Math, clamp=x=>Math.max(0,Math.min(x,1)),mix=(a,b,v)=>a+(b-a)*v
// Drafted seams in a 300-unit-wide pattern. The hem, neckline and sleeve sections
// are independent of the fabric texture. Each cuff ends in an open, rolled edge.
const patterns={
 palm:{
  height:450,top:[29,23,17,8,26,53,26,8,17,23,29],
  back:[29,23,17,8,7,7,7,8,17,23,29],
  rows:[[86,213,29],[91,207,60],[92,207,80],[102,198,120],[94,205,155],[81,217,190],[70,228,220],[57,241,263],[46,254,310],[34,269,350],[21,280,382],[7,294,416]],
  hem:[416,423,432,435,441,441,441,437,434,429,416],
  width:36,volume:74,pleats:7,collar:.24,slit:1
 },
 midnight:{
  height:450,top:[11,7,4,39,52,57,52,39,4,7,11],back:[11,7,4,10,14,17,14,10,4,7,11],
  rows:[[82,216,11],[89,210,51],[95,201,99],[95,197,130],[82,208,170],[73,218,208],[65,224,247],[60,232,280],[56,238,310],[52,248,340],[48,260,370],[44,281,400],[41,290,419]],
  hem:[431,439,442,444,445,445,443,439,434,426,419],
  width:34,volume:64,pleats:6,collar:.28,slit:1,
  sleeve:[[80,12,93,39],[68,26,96,58],[60,52,91,87],[50,91,78,119],[40,130,69,150],[28,167,55,188],[16,197,43,219],[4,229,34,240]],mirror:297
 },
 sorbet:{
  height:277.5,top:[32,28,24,21,23,25,23,21,24,28,32],
  rows:[[88,212,32],[94,205,62],[93,205,85],[102,195,110],[105,192,136],[90,207,159],[75,231,180],[58,257,207],[39,277,235]],
  hem:[235,249,254,258,260,259,256,253,242,225,202],
  width:34,volume:87,pleats:10,collar:.24,mirror:299,
  sleeve:[[87,33,97,67],[77,43,94,92],[62,62,92,113],[47,80,94,137],[25,94,96,150],[7,111,93,154]]
 },
 saffron:{
  height:311,top:[7,5,4,34,36,36,36,34,4,5,7],
  rows:[[89,209,7],[98,198,36],[98,196,63],[108,188,92],[107,188,101],[86,207,130],[62,243,157],[47,250,171],[60,238,190],[32,281,218],[6,294,238]],
  hem:[239,261,278,293,302,304,299,289,273,251,234],
  width:30,volume:108,pleats:14,collar:.27,mirror:299,
  sleeve:[[88,6,102,28],[75,11,104,41],[63,26,102,55],[59,43,101,65],[62,56,98,70],[70,64,96,71]]
 }
}
function sewn(id,texture,time,gust){
 const p=patterns[id],h=p.height,H=id==='sorbet'?242:h*.97
 const mesh=new T.Group()
 const fabric=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,alphaTest:.32})
 fabric.onBeforeCompile=shader=>{
  shader.uniforms.t=time;shader.uniforms.gust=gust
  shader.vertexShader='uniform float t; uniform float gust; varying float brightness;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed = position;
    float hem=pow(1.-smoothstep(-.54,.25,position.y),1.6);
    float phase = 2.32*t + position.y*7.2;
    float wind = .6 + gust;
    transformed.x += wind*hem*.036*sin(phase+position.x*3.);
    transformed.y += wind*hem*.019*sin(phase+position.x*14.);
    transformed.z += wind*(.004+.035*hem)*cos(phase+position.x*16.);
    brightness=1.+.065*((normalMatrix*normal).x-normal.x)+.04*hem*sin(phase+position.x*24.);
  `)
  shader.fragmentShader='varying float brightness;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight *= brightness;\n#include <opaque_fragment>')
 }
 const pt=(x,y,z,u=x,v=y)=>[(x-150)/H,(h/2-y)/H,z/H,u/300,v/h]
 const [,,y0]=p.rows[0],ylast=p.rows.at(-1)[2]
 const top=p.top.map(n=>[n]),hem=p.hem.map(n=>[n]),back=(p.back||p.top).map(n=>[n])
 for(const face of [1,-1]){
  add(mesh,sections(96,86,(s,t)=>{
   const a=(s-.5)*PI,u=(sin(a)+1)/2,depth=cos(a)
   const [l,r,yy]=spline(p.rows,t)
   const neck=(1-clamp(t/.25))**2,skirt=clamp((t-.35)/.65),bottom=skirt**2
   const dip=spline(face===1?top:back,u)[0]
   const y=yy+(dip-y0)*neck+(spline(hem,u)[0]-ylast)*bottom
   const collar=Math.sqrt(Math.max(0,1-((u-.5)/p.collar)**2))
   let x=mix(l,r,u)
   const thickness=mix(p.width+5*sin(11*t),p.volume,bottom)
   const fold=p.pleats*skirt*(.54*sin(u*47+3*t)+.32*sin(u*79-4*t))
   let z=face*mix(depth*(thickness+fold),collar*p.width*.7,neck)
   z+=skirt*(10*sin(t*4+u*3)+6*sin(u*6))+(u-.5)*14*bottom
   if(p.slit&&face>0)z+=clamp((t-.72)/.28)**2*13*u**7
   let U=x,V=y
   // Use the uninterrupted back panel on the reverse side of the wrap and placket.
   if(face<0&&id==='sorbet'&&y<140){
    U=103+.31*(x-l);V=44+.65*y
   }
   if(face<0&&id==='palm'){
    if(y>32&&Math.abs(x-151)<6)U=x+13
    if(y<49&&u>.29&&u<.72){U=157+.58*(x-150);V=14+y*.2}
   }
   if(face<0&&id==='midnight'&&t<.20&&u>.18&&u<.82){
    U=114+72*u;V=76+110*t
   }
   return pt(x,y,z,U,V)
  },face<0),fabric)
 }
 if(p.sleeve)for(const side of [1,-1]){
  add(mesh,sections(48,42,(s,t)=>{
   const [x0,y0,x1,y1]=spline(p.sleeve,t),angle=s*2*PI
   const k=(cos(angle)+1)/2,b=sin(angle),radius=Math.hypot(x1-x0,y1-y0)*.46
   const bulge=b*(radius+7*(1-t)+1.6*sin(9*angle+t*8))
   const x=mix(x0,x1,k)+(id==='sorbet'?5:1)*b*t**4
   const y=mix(y0,y1,k)-b*3*t**4
   return pt(side>0?x:p.mirror-x,y,bulge+8*t)
  }),fabric)
 }
 return mesh
}
function metal(map){
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide})
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 dir;\n'+shader.vertexShader.replace('#include <begin_vertex>','dir=normalMatrix*normal;\n#include <begin_vertex>')
  shader.fragmentShader='varying vec3 dir;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float beam=abs(dot(normalize(dir),normalize(vec3(.53,.26,.79))));
   outgoingLight=outgoingLight*(.84+.21*beam)+.32*pow(beam,38.);
   #include <opaque_fragment>
  `)
 }
 return mat
}
// Rounds the stud on both sides, with a recessed pin and small ring below.
function pendant(id,map){
 const isBlue=id==='orbit',root=new T.Group(),surface=metal(map)
 const gold=new T.MeshBasicMaterial({color:0xd7a039})
 const point=(x,y,z,u=x,v=y)=>[x,.5-y,z,.5+u*(isBlue?1312/1199:1398/1125),v]
 const y0=isBlue?.155:.17,r=isBlue?.151:.162
 add(root,sections(54,32,(s,t)=>{
  const a=s*2*PI,b=t*PI
  return point(r*sin(b)*cos(a),y0+r*cos(b),.075*sin(a)*sin(b))
 }),surface)
 const pin=add(root,new T.CylinderGeometry(.007,.007,.23,12),gold)
 pin.rotation.x=PI/2;pin.position.set(0,.5-y0,-.17)
 const hinge=isBlue?.343:.36
 const loop=add(root,new T.TorusGeometry(.031,.011,10,32),gold)
 loop.position.y=.5-hinge
 const body=new T.Group()
 body.position.y=.5-hinge;root.add(body)
 const offset=(...args)=>{const q=point(...args);q[1]-=.5-hinge;return q}
 if(isBlue){
  add(body,sections(100,36,(s,t)=>{
   const a=s*PI*2,b=t*PI*2,R=.235+.058*cos(b)
   return offset(R*cos(a),.678+R*sin(a),.06*sin(b))
  }),surface)
 }else{
  const profile=[[.016,.383],[.031,.414],[.088,.442],[.184,.50],[.26,.596],[.315,.714],[.342,.768],[.347,.833]]
  add(body,sections(100,56,(s,t)=>{
   const a=2*PI*s,[rad,y]=spline(profile,t),x=rad*sin(a)
   return offset(x,y,rad*cos(a),rad*.89*sin(a*2),y)
  }),surface)
  for(let i=0;i<16;i++){
   const a=i*PI/8,round=new T.Group()
   round.position.set(.322*sin(a),hinge-.838,.322*cos(a));body.add(round)
   const join=add(round,new T.TorusGeometry(.024,.007,8,14),gold);join.position.y=-.024
   add(round,sections(22,12,(s,t)=>{
    let a=s*2*PI,b=t*PI,x=.043*sin(b)*sin(a),y=.043*cos(b)
    return [x,-.092+y,.043*cos(a)*sin(b),.498+x*.81,.932-y*.82]
   }),surface)
   round.userData.swing=0
  }
 }
 body.userData.hinge=true
 return root
}
export function model(id,image,time,wind){
 const map=tex(image)
 if(id==='kurti')return garment(map,time,wind)
 if(id==='flare')return anarkali(map,time,wind)
 if(patterns[id])return sewn(id,map,time,wind)
 if(id==='earring'){
  const silver=jewellery(map)
  const group=new T.Group();group.add(silver);return group
 }
 return pendant(id,map)
}
