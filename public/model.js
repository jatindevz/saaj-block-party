import {products,picture} from './catalog.js'

const $=id=>document.getElementById(id)
// Each photograph keeps its own natural proportions. Earring and floor
// coordinates are fractions of the original image, independent of viewport.
const photos={
 palm:{ears:[[0.4033,0.1185],[0.5205,0.1029]],floor:0.9798,detail:[0.68182,0.48006]},
 kurti:{ears:[[0.4443,0.1107]],floor:0.9889,detail:[0.34689,0.48006]},
 flare:{ears:[[0.3213,0.0957]],floor:0.9876,detail:[0.32137,0.48246]},
 sorbet:{ears:[[0.4023,0.0957]],floor:0.9876,detail:[0.32297,0.46651]},
 midnight:{ears:[[0.5352,0.0931]],floor:0.9850,detail:[0.65869,0.53589]},
 saffron:{ears:[[0.4551,0.1406]],floor:0.9811,detail:[0.37879,0.53668]}
}
const percent=n=>(100*n)+'%'
function jewelry(container,jewel,positions){
 container.replaceChildren()
 if(!jewel)return
 for(const [x,y] of positions){
  const accessory=new Image()
  accessory.alt=''
  accessory.className=jewel
  accessory.src=picture(jewel)
  accessory.style.left=percent(x)
  accessory.style.top=percent(y)
  container.append(accessory)
 }
}

export function modelViewer(restore){
 const page=$('fitting'),action=$('photoAction'),zoom=$('modelZoom')
 const fit=$('photoFit'),frame=$('earFrame'),back=$('restore')
 let current='',enlarged=false,detail=false,previousPair
 function magnify(on){
  enlarged=on
  page.classList.toggle('bigger',on)
  zoom.querySelector('use').setAttribute('href',on?'#cross':'#lens')
  zoom.title=on?'Zoom out':'Zoom in on outfit'
  zoom.setAttribute('aria-label',zoom.title)
  action.setAttribute('aria-label',detail?'Return to outfit':on?'Restore photo size':'Enlarge photo')
 }
 function reset(){
  if(detail){if(!back.hidden)restore()}
  else magnify(false)
 }
 back.onclick=restore
 zoom.onclick=()=>magnify(!enlarged)
 action.onclick=()=>detail?reset():magnify(!enlarged)
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('modelStage').hidden&&!document.querySelector('dialog[open]'))reset()
 })
 function hide(){
  page.classList.remove('earshot')
  magnify(false)
 }
 function set(id,jewel,close,wear){
  const {ears,floor,detail:anchor}=photos[id]
  const name=products[id].name,accessory=jewel?products[jewel].name:''
  const image=close?frame.querySelector('.face'):$('lookPhoto')
  const src='./assets/photos/'+(close?'ear-':'')+id+'.webp'
  const group=close?frame.querySelector('.piercing'):$('worn')
  const change=id!==current||detail!==close
  detail=close
  current=id
  page.style.setProperty('--back',products[close?jewel:id].shade)
  page.classList.toggle('earshot',close)
  $('flower').style.removeProperty('transform')
  $('photoFrame').hidden=close
  $('portrait').hidden=!close
  back.hidden=!close||!wear
  zoom.hidden=close
  action.hidden=close&&!wear
  if(!change&&previousPair===jewel)return
  previousPair=jewel
  if(change)magnify(false)
  if(close){
   frame.style.setProperty('--x',anchor[0])
   frame.style.setProperty('--y',anchor[1]+.07)
  }else fit.style.setProperty('--floor',percent(floor))
  image.alt=close?accessory+' on the model':'Model wearing '+name+(jewel?' with '+accessory:'')
  // Never place jewelry on the outgoing model during a slow image load.
  function ready(){
   if(id!==current||close!==detail)return
   if(!close)fit.style.aspectRatio=image.naturalWidth+' / '+image.naturalHeight
   image.style.visibility='visible'
   jewelry(group,jewel,close?[anchor]:ears)
  }
  image.onload=ready
  image.onerror=()=>{
   image.onload=image.onerror=null
   image.src=picture(close?jewel:id)
   image.style.visibility='visible'
   image.alt=close?accessory:name
   group.replaceChildren()
  }
  if(image.getAttribute('src')!==src){
   group.replaceChildren()
   image.style.visibility='hidden'
   image.src=src
  }else if(image.complete&&image.naturalWidth)ready()
 }
 return {set,hide}
}
