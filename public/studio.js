import * as T from './assets/three.js'
const sin=Math.sin,cos=Math.cos, PI=Math.PI, mix=(x,y,a)=>x+(y-x)*a
const sat=t=>Math.max(0,Math.min(1,t))
const V=(...xyz)=>new T.Vector3(...xyz)
function add(parent,geo,mat){
 const obj=new T.Mesh(geo,mat); parent.add(obj); return obj
}
function tex(el){
 const texture=new T.Texture(el);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;texture.needsUpdate=true
 return texture
}
// Smooth pattern curves. Coordinates are millimetre-like tailoring units in the photo atlas.
function spline(points,t){
 let x=sat(t)*(points.length-1),a=Math.floor(x),f=x-a
 return points[a].map((b,i)=>{
  const p=k=>points[Math.min(points.length-1,Math.max(0,k+a))][i]
  return b+.5*f*(p(1)-p(-1)+f*(2*p(-1)-5*b+4*p(1)-p(2)+f*(-p(-1)+3*b-3*p(1)+p(2))))
 })
}
function sections(nx,ny,fn,flip=false){
 const pos=[],uv=[],idx=[]
 for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
  let [X,Y,Z,U,V]=fn(x/nx,y/ny)
  pos.push(X,Y,Z);uv.push(U,1-V)
  if(x*y){
   let a=(nx+1)*y+x,b=a-nx-1
   if(flip)idx.push(a,b,b-1,a,b-1,a-1)
   else idx.push(a,b-1,b,a,a-1,b-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
// The bodice is lofted from the neckline through a set of oval sections.
// Its separate front and back meet at the shoulders, side seams and split at the hem.
function garment(atlas,time,wind){
 const body=new T.Group()
 const material=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide,alphaTest:.42})
 material.onBeforeCompile=(shader)=>{
  shader.uniforms.clock=time; shader.uniforms.wind=wind
  shader.vertexShader='uniform float clock; uniform float wind; varying float lightShift;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed=position;
    float drop=clamp(.5-position.y,0.,1.);
    float x=position.x*6.;
    float air=sin(2.02*clock-6.5*drop+x*.56);
    float motion=wind+0.53;
    float hem=drop*drop;
    transformed.x += motion*hem*(.066*air+.026*cos(clock*3.-x));
    transformed.z += motion*(.011+hem*.078)*sin(1.8*clock+x*1.12-4.*drop);
    transformed.y += motion*hem*(.034*cos(x+clock*1.8)+.018*air);
    float cuff=smoothstep(.13,.4,abs(position.x))*smoothstep(.0,.21,position.y);
    transformed.y+=cuff*.025*air;
    transformed.z+=cuff*.035*cos(2.1*clock);
    lightShift=1.+(.025+.032*wind)*air+.055*((normalMatrix*normal).x-normal.x);
  `)
  shader.fragmentShader='varying float lightShift;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight*=lightShift;
   #include <opaque_fragment>
  `)
 }
 const lining=material.clone()
 lining.onBeforeCompile=(shader)=>{
  material.onBeforeCompile(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    if(!gl_FrontFacing && vMapUv.y>.62){
      vec2 panel=vec2(.609+(vMapUv.x-.6)*.79,.50+(vMapUv.y-.62)*.93);
      vec3 back=texture2D(map,panel).rgb;
      float contrast=.86+.10*sin(panel.x*37.)+.04*sin(panel.y*49.);
      diffuseColor.rgb=back*contrast;
    }
  `)
 }
 lining.customProgramCacheKey=()=>'kurti-reverse'
 const mapPoint=(x,y,z,u=x,v=y)=>[(x-543)/1268,(720-y)/1268,z/1268,u/1086,v/1448]
 const left=[[461,152],[460,284],[460,410],[474,536],[424,660],[378,778],[300,902],[238,946],[150,981],[80,1036],[41,1088]]
 const right=[[934,201],[931,331],[898,442],[871,562],[840,663],[868,780],[895,901],[913,990],[930,1108],[947,1232],[964,1344]]
 const neck=[[461,152],[511,133],[566,117],[609,93],[632,155],[672,195],[723,207],[792,206],[834,183],[853,135],[878,164],[909,184],[934,201]]
 const hem=[[41,1088],[120,1094],[205,1136],[280,1198],[367,1243],[456,1280],[540,1301],[628,1312],[700,1324],[786,1345],[854,1355],[918,1314],[964,1344]]
 const upperBack=[[461,152],[511,133],[566,117],[609,93],[652,110],[701,124],[760,131],[797,135],[826,135],[853,135],[878,164],[909,184],[934,201]]
 const lowerBack=[[41,1088],[82,1166],[154,1218],[224,1257],[290,1285],[368,1312],[470,1313],[590,1310],[690,1313],[782,1315],[867,1311],[925,1325],[964,1344]]
 for(const side of [1,-1]){
  add(body,sections(96,94,(s,t)=>{
   const theta=(s-.5)*PI,k=.5+.5*sin(theta),depth=cos(theta)
   let [lx,ly]=spline(left,t),[rx,ry]=spline(right,t)
   let x=mix(lx,rx,k),y=mix(ly,ry,k)
   const [x0,y0]=spline(side>0?neck:upperBack,k)
   const [x1,y1]=spline(side>0?hem:lowerBack,k)
   let top=Math.pow(1-sat(t/.21),2), low=Math.pow(sat((t-.58)/.42),1.5)
   x+=(x0-mix(461,934,k))*top+(x1-mix(41,964,k))*low
   y+=(y0-mix(152,201,k))*top+(y1-mix(1088,1344,k))*low
   const roundNeck=Math.min(1,Math.sqrt(Math.max(0,1-((k-.5)*4)**2)))
   let z=side*(depth*(126+27*sin(t*PI*3)+60*t*t)*(1-top)+roundNeck*95*top)
   z+=depth*side*(.35+t)*(18*sin(16*k+t*9.7)+10*sin(24*k-t*4))*Math.min(1,t*9)
   z+=(-60+110*k)*t+48*sin(t*6)+23*sin(t*12+1.1)-20
   const slit=sat((t-.77)/.23)**2
   if(side>0){x-=slit*107*Math.pow(k,10);z+=slit*47*k*k}
   // The front rim turns up and the underside of the back is visible through the flare.
   // Use the unprinted lining at the inner edge so the rear of the collar
   // does not repeat the visible front piping when viewed from the side.
   if(side<0 && t<.135 && k>.25 && k<.75){
     let fade=sat((t-.004)*52)*sat((.135-t)*18)*sat((k-.25)*28)*sat((.75-k)*28)
     return mapPoint(x,y,z,mix(x,685+(k-.4)*160,fade),mix(y,156+140*t,fade))
   }
   return mapPoint(x,y,z)
  },side<0),side<0?lining:material)
 }
 // Rounded sleeves swept from the shoulder to a turned cuff. The near and far lip have
 // different arcs, leaving the hollow tube visible when the garment turns.
 const sleeves=[
  {upper:[[464,152,0],[393,202,20],[331,263,36],[265,346,66],[207,318,113],[145,287,164],[85,272,221]],lower:[[484,386,1],[424,426,27],[365,474,52],[292,509,83],[216,527,129],[159,532,180],[92,531,224]],dir:1},
  {upper:[[908,187,-13],[991,248,0],[1011,363,0],[1002,501,4],[1009,593,17],[1052,693,49],[1080,775,87]],lower:[[853,409,0],[842,502,-14],[849,561,-12],[861,611,-4],[868,688,15],[902,778,40],[945,870,82]],dir:-1}
 ]
 for(const {upper,lower,dir} of sleeves){
  add(body,sections(64,60,(s,t)=>{
   let a=2*PI*s,k=.5-.5*cos(a), bulge=sin(a)
   const [x0,y0,z0]=spline(upper,t),[x1,y1,z1]=spline(lower,t)
   const end=Math.pow(t,5)
   let x=mix(x0,x1,k)+bulge*end*(dir>0?54:-24)
   let y=mix(y0,y1,k)+(dir>0?10:-51)*bulge*end
   let z=mix(z0,z1,k)+bulge*(dir>0?102:80)*(1+.09*sin(t*11+bulge*2))*(1-.27*end)
   z+=bulge*27*Math.pow(1-t,2)+bulge*8*sin(6*a+t*14)
   return mapPoint(x,y,z)
  }),material)
 }
 return body
}
// Full Swing is cut from separate front and back panels. Each curved section
// widens from the fitted yoke into the swept-up, pleated skirt.
function anarkali(atlas,time,wind){
 const outfit=new T.Group()
 const cloth=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide,alphaTest:.42})
 cloth.onBeforeCompile=shader=>{
   shader.uniforms.clock=time
   shader.uniforms.gust=wind
   shader.vertexShader='uniform float clock;uniform float gust;varying float clothLight;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     vec3 transformed=position;
     float skirt=(1.-smoothstep(-.54,.21,position.y));
     float s=position.x*10.0;
     float wave=sin(s*1.45+2.9*clock+position.y*4.);
     transformed.z+=skirt*(.032+.037*gust)*wave;
     transformed.y+=skirt*(.023+.025*gust)*cos(s+clock*2.);
     transformed.x+=skirt*.039*sin(2.*clock+position.x*5.);
     clothLight=1.+.054*wave*skirt+.07*((normalMatrix*normal).z-normal.z);
   `)
   shader.fragmentShader='varying float clothLight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight*=clothLight;
    #include <opaque_fragment>
   `)
 }
 const point=(x,y,z,u=x,v=y)=>[(x-485)/1304,(684-y)/1304,z/1304,u/1145,v/1374]
 const seamsL=[[202,44],[222,143],[232,262],[259,352],[260,410],[213,503],[164,607],[117,735],[69,881],[27,1035],[11,1226]]
 const seamsR=[[578,46],[560,143],[547,262],[523,352],[527,410],[588,501],[670,607],[756,710],[866,732],[994,717],[1118,706]]
 const front=[[202,44],[241,42],[272,34],[279,142],[316,156],[392,158],[463,155],[503,144],[513,33],[545,42],[578,46]]
 const back=[[202,44],[241,42],[272,34],[300,49],[346,64],[392,67],[454,62],[487,50],[513,33],[545,42],[578,46]]
 const skirt=[[11,1226],[88,1253],[162,1267],[230,1256],[308,1302],[378,1281],[459,1292],[535,1262],[617,1213],[680,1228],[756,1173],[833,1102],[914,1050],[970,984],[1030,936],[1081,849],[1118,706]]
 const inside=[[11,1226],[69,1270],[151,1290],[211,1308],[288,1330],[366,1315],[450,1316],[525,1286],[620,1272],[689,1280],[772,1252],[851,1195],[933,1140],[971,1071],[1065,980],[1120,863],[1118,706]]
 for(const side of [1,-1]){
  add(outfit,sections(108,82,(u,v)=>{
   const a=(u-.5)*PI,k=.5+.5*sin(a),depth=cos(a)
   let [lx,ly]=spline(seamsL,v),[rx,ry]=spline(seamsR,v)
   const [tx,ty]=spline(side>0?front:back,k)
   const [hx,hy]=spline(side>0?skirt:inside,k)
   const top=(1-sat(v/.28))**1.6,flare=sat((v-.4)/.6),base=flare**1.85
   let x=mix(lx,rx,k)+top*(tx-mix(202,578,k))+base*(hx-mix(11,1118,k))
   let y=mix(ly,ry,k)+top*(ty-mix(44,46,k))+base*(hy-mix(1226,706,k))
   const neckDepth=88*Math.sqrt(Math.max(0,1-((k-.5)/.302)**2))
   const pleats=flare*(18*sin(k*76)+14*sin(k*46+v*2))
   const thickness=99+28*sin(9*v)+178*flare**1.55+pleats
   const z=side*mix(thickness*depth,neckDepth,top)+base*(k-.5)*161+flare*43*sin(k*7)
   // The back yoke has uninterrupted red fabric above the embroidered belt.
   if(side<0&&v<.30&&k>.17&&k<.84){
    const a=sat(v*70)*sat((.30-v)*40)
    return point(x,y,z,mix(x,286+98*k,a),mix(y,183+460*v,a))
   }
   return point(x,y,z)
  },side<0),cloth)
 }
 // Short gathered puff sleeves with an inset opening below each embroidered band.
 for(const side of [-1,1]){
  const outside=[[189,45],[139,58],[91,124],[55,196],[57,250],[82,298],[68,350]]
  const inner=[[228,85],[232,142],[231,210],[230,259],[224,305],[194,334],[170,386]]
  add(outfit,sections(52,42,(u,v)=>{
   let [x1,y1]=spline(outside,v),[x2,y2]=spline(inner,v)
   let ang=u*2*PI,f=.5+.5*cos(ang),bulge=sin(ang),end=v**6
   let x=mix(x1,x2,f)+bulge*8*end,y=mix(y1,y2,f)-bulge*15*end
   if(side>0)x=782-x
   return point(x,y,bulge*(55+39*sin(v*PI)+5*sin(ang*8)*sin(v*PI))+28*v)
  }),cloth)
 }
 // Waist ties trail with slightly different pendulum phases.
 const string=new T.MeshBasicMaterial({color:0xb30b19}),trim=new T.MeshBasicMaterial({color:0xffcd8d})
 const ties=[]
 for(const j of [0,1]){
  const tie=new T.Group();outfit.add(tie);tie.position.set(.027,.22,.01)
  const x=j?.195:.157,y=j?-.071:-.111
  const line=new T.CatmullRomCurve3([V(0,0,0),V(x*.37,y*.54,.042),V(x*.77,y*.85,.046),V(x,y,.056)])
  add(tie,new T.TubeGeometry(line,22,.0028,6,false),string)
  const end=new T.Group();tie.add(end);end.position.set(x,y,.056)
  end.rotation.z=j?.91:.57
  for(let k=0;k<3;k++)add(end,new T.SphereGeometry(.0095,12,9),k===1?trim:string).position.y=-k*.013
  const tassel=add(end,new T.CylinderGeometry(.009,.032,.044,24),string);tassel.position.y=-.052
  const edge=add(end,new T.CylinderGeometry(.032,.033,.009,24),trim);edge.position.y=-.076
  ties.push(tie)
 }
 outfit.userData.ties=ties
 return outfit
}

// Studio silver: broad light sources separated by dark flags in reflection space.
function silverMaterials(picture){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256
 const c=canvas.getContext('2d'),g=c.createLinearGradient(72,0,190,256)
 ;['#151317','#a3a3a6','#48433c','#0c0b0c','#80746a','#fffefb','#dcd9d1','#fafafe','#423736','#191417','#ddd4bc','#faf9ea','#645643','#221915','#080808'].forEach((color,i)=>g.addColorStop(i/14,color))
 c.fillStyle=g;c.fillRect(0,0,256,256)
 for(const[x,y,r]of[[62,168,48],[194,127,36],[131,183,41]]){
  let spot=c.createRadialGradient(x,y,0,x,y,r)
  spot.addColorStop(0,'white');spot.addColorStop(.54,'#ffffffde');spot.addColorStop(1,'#ffffff00')
  c.fillStyle=spot;c.fillRect(0,0,256,256)
 }
 const silver=new T.MeshMatcapMaterial({matcap:tex(canvas),side:T.DoubleSide})
 silver.onBeforeCompile=shader=>{
  shader.uniforms.silverAtlas={value:picture}
  shader.fragmentShader='uniform sampler2D silverAtlas;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 loc=vec2(.20117,1.-.85156)+(uv-.5)*vec2(.119,.079);
   vec3 reflection=texture2D(silverAtlas,loc).rgb;
   outgoingLight=reflection*.92+outgoingLight*.085;
   #include <opaque_fragment>
  `)
 }
 return silver
}
function jewellery(picture){
 const group=new T.Group(),silver=silverMaterials(picture)
 const mat=new T.MeshBasicMaterial({map:picture,side:T.DoubleSide,alphaTest:.23})
 mat.onBeforeCompile=(shader)=>{
  shader.vertexShader='varying vec3 viewN;\n'+shader.vertexShader.replace('#include <begin_vertex>','viewN=normalMatrix*normal;\n#include <begin_vertex>')
  shader.fragmentShader='varying vec3 viewN;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float band=dot(normalize(viewN), normalize(vec3(.31,.68,.62)));
   outgoingLight=outgoingLight*(.8+.35*abs(band))+.38*pow(abs(band),28.);
   #include <opaque_fragment>
  `)
 }
 const ringGeo=new T.TorusGeometry(33,10,8,24),ballG=new T.SphereGeometry(1,24,16)
 function metalBall(parent,x,y,z,size){
  const ball=add(parent,ballG,silver);ball.position.set(x,y,z);ball.scale.setScalar(size)
 }
 function ring(parent,x,y,z,ry=0){const a=add(parent,ringGeo,silver);a.position.set(x,y,z);a.rotation.y=ry;return a}
 const mount=new T.Group()
 mount.position.y=-55;mount.scale.setScalar(.66667)
 group.add(mount)
 // Petals have a hammered concave face, rounded rim and a raised central stud.
 for(let i=0;i<6;i++){
  let a=i*PI/3
  function petal(s,t){
   const k=t*PI*2
   const px=123*sin(k)*s*(1+.21*cos(k)),py=224+189*cos(k)*s
   const z=64*(s*s-.8)+26*sin(py/128)+.105*py+1.5*sin(px*.19)*cos(py*.23)
   const x=px*cos(a)-py*sin(a),y=px*sin(a)+py*cos(a)
   return [x,y,z,(500+px*.86*(i%2?1:-1))/1024,(825-py*.938-10)/1536]
  }
  add(mount,sections(24,76,petal),mat)
  const rim=new T.CatmullRomCurve3(Array.from({length:48},(_,j)=>V(...petal(1,j/48).slice(0,3))),true)
  add(mount,new T.TubeGeometry(rim,90,6,6,true),silver)
 }
 metalBall(mount,0,0,44,75)
 ring(mount,0,448,40)
 const hook=[[5,444,26],[8,470,92],[-34,515,97],[-99,594,75],[-104,692,56],[-56,775,0],[13,795,-66],[81,735,-145],[147,593,-219],[245,460,-285]]
 add(mount,new T.TubeGeometry(new T.CatmullRomCurve3(hook.map(p=>V(...p))),80,15,12,false),silver)
 metalBall(mount,245,460,-285,15)
 const beads=[]
 for(const s of [-2,-1,0,1,2]){
  const x=s*142, y=[-436,-362,-321][Math.abs(s)]
  const join=new T.LineCurve3(V(x,y+27,51),V(s===0?0:Math.sign(s)*(Math.abs(s)===1?120:280),y+98,27))
  add(mount,new T.TubeGeometry(join,3,10,9,false),silver)
  ring(mount,x,y,51)
  const holder=new T.Group();mount.add(holder);holder.position.set(x,y-23,51)
  ring(holder,0,-23,0,1.34);metalBall(holder,0,-118,0,67)
  holder.userData.swing=0;beads.push(holder)
 }
 group.userData={beads}; group.scale.setScalar(1/1000)
 return group
}
export function createScene(canvas,photos){
 const ctx=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false})
 if(!ctx)throw new Error('WebGL2 unavailable')
 const engine=new T.WebGLRenderer({canvas,context:ctx,alpha:true,antialias:true})
 const world=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,12000)
 camera.position.z=5000
 const time={value:0},wind={value:0},flutter={value:0}
 const cloth=garment(tex(photos[0]),time,wind)
 const drop=jewellery(tex(photos[1])),other=drop.clone()
 other.userData.beads=[]
 other.traverse(child=>{if(child.userData.swing===0)other.userData.beads.push(child)})
 const flared=anarkali(tex(photos[3]),time,flutter)
 const objects=[cloth,drop,other,flared]
 world.add(...objects)
 const shade=document.createElement('canvas')
 shade.style.cssText='position:absolute;width:100%;height:100%;inset:0;filter:blur(clamp(3px,.52vw,12px));opacity:.53;mix-blend-mode:multiply;pointer-events:none'
 canvas.before(shade)
 const shadow=shade.getContext('2d')
 const silhouettes=photos.map(img=>{
  const c=document.createElement('canvas');c.width=168;c.height=Math.round(168*img.naturalHeight/img.naturalWidth)
  c.getContext('2d').drawImage(img,0,0,c.width,c.height)
  return c
 })
 let w,h
 function resize(width,height){
  w=width;h=height;camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix()
  engine.setPixelRatio(Math.min(devicePixelRatio,1.55,1728/Math.max(w,h)));engine.setSize(w,h,false)
  shade.width=Math.round(w*.29);shade.height=Math.round(h*.29)
 }
 function render(parts,t){
  time.value=t;wind.value=parts[0].gust;flutter.value=parts[3].gust
  shadow.setTransform(shade.width/w,0,0,shade.height/h,0,0)
  shadow.clearRect(0,0,w,h)
  objects.forEach((obj,i)=>{
   const p=parts[i]
   obj.visible=p.visible
   if(!p.visible)return
   obj.position.set(p.x-w*.5,h*.5-p.y,p.depth*1200)
   obj.rotation.set(p.pitch,p.yaw,p.roll,'ZXY')
   const metal=i===1||i===2
   obj.scale.setScalar(p.size/(metal?1000:1))
   if(i===3){
    obj.userData.ties.forEach((tie,k)=>{
     tie.rotation.z=.13*sin(t*2.3+k*.8)-.16*k
     tie.rotation.y=.31*cos(t*1.7+k*.9)
    })
   }
   if(metal){
    obj.userData.beads.forEach((mount,k)=>{
     mount.rotation.z=-p.roll*.62+.21*sin(t*2.4+k*.6+i)+.4*p.gust
     mount.rotation.x=.16*cos(t*3.4+k)
    })
   }
   shadow.save()
   if(!metal){
    shadow.translate(p.x+p.size*.21,p.y+p.size*.33)
    shadow.transform(.90,.01,-.76,.29,0,0)
   }else {
    shadow.translate(p.x+p.size*.38,p.y+p.size*.36)
    shadow.transform(.94,.04,-.34,.61,0,0)
   }
   shadow.rotate(-p.roll);shadow.scale(Math.max(.21,Math.abs(cos(p.yaw))),1)
   const length=p.size*(metal?1.032:i===3?1.055:1.14),width=length*photos[i].naturalWidth/photos[i].naturalHeight
   shadow.drawImage(silhouettes[i],-width*.5,-length*.5,width,length)
   shadow.restore()
  })
  shadow.globalCompositeOperation='source-in';shadow.fillStyle='#732e03';shadow.fillRect(0,0,w,h);shadow.globalCompositeOperation='source-over'
  engine.render(world,camera)
 }
 return {resize,render}
}

export {garment,anarkali,jewellery,tex,sections,spline,add}
