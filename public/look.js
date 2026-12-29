import {products,kurtis,pairs,sizes,money,picture} from './catalog.js'
import {addToBag,remaining} from './shop.js'
import {viewer} from './turntable.js?v=motion-on'
import {modelViewer} from './model.js'
const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
const fromUrl=(key,list)=>list.includes(params.get(key))?params.get(key):list[0]
let dress=fromUrl('kurti',kurtis),jewel=fromUrl('pair',pairs),size='',detail=false
let wear=params.get('only')!=='earrings',pair=params.get('only')!=='kurti'
const pop=$('pop'), mobile=matchMedia('(max-width:739px)')
let onModel=params.get('view')!=='3d',studio
const model=modelViewer(()=>{detail=false;updateStage()})
function switchView(value){
 if(value===onModel)return
 onModel=value
 update()
 bringIntoView()
}
$('showModel').onclick=()=>switchView(true)
$('show3D').onclick=()=>switchView(false)
function samples(list){
 return list.map(id=>`<button class="sample" style="--swatch:${products[id].tile}" title="${products[id].name} · ${money(products[id].price)}" aria-label="${products[id].name}" data-id="${id}"><img src="${picture(id)}" alt="" draggable="false"></button>`).join('')
}
$('dresses').innerHTML=samples(kurtis)
$('jewels').innerHTML=samples(pairs)
$('sizeOptions').innerHTML=sizes.map(s=>`<button class="size" data-size="${s}">${s}</button>`).join('')
function sizeControls(){
 if(size&&!remaining(dress,size))size=''
 $('sizeTitle').className=''
 $('sizeTitle').textContent=size?'Size '+size:'Select size'
 for(const btn of $('sizeOptions').children){
  const s=btn.dataset.size,left=remaining(dress,s)
  btn.setAttribute('aria-pressed',s===size)
  btn.disabled=!left
  btn.title=left?'Size '+s:s+' unavailable'
  btn.setAttribute('aria-label',btn.title)
 }
}
function updateStage(){
 if(!pair||!wear)detail=false
 $('closer').hidden=!wear||!pair
 $('closer').querySelector('span').textContent=detail?'Full look':'See details'
 $('closer').setAttribute('aria-pressed',detail)
 $('share').disabled=!wear&&!pair
 $('display').classList.toggle('unselected',!wear&&!pair)
 const shown=wear||!pair?dress:null
 const selectedPair=pair?jewel:null
 $('showModel').setAttribute('aria-pressed',onModel)
 $('show3D').setAttribute('aria-pressed',!onModel)
 const changed=$('fitting').dataset.view!==(onModel?'model':'3d')
 $('fitting').dataset.view=onModel?'model':'3d'
 $('viewport').hidden=onModel
 $('modelStage').hidden=!onModel
 if(onModel)model.set(dress,selectedPair,detail||(!wear&&pair),wear)
 else{
  model.hide()
  studio??=viewer(()=>{detail=!detail;updateStage()})
  if(changed)studio.resize()
  studio.set(shown,selectedPair,detail)
 }
}
function lookUrl(){
 const url=new URL(location.href)
 url.searchParams.set('kurti',dress)
 url.searchParams.set('pair',jewel)
 if(onModel){url.searchParams.delete('view');url.searchParams.delete('motion')}
 else url.searchParams.set('view','3d')
 if(wear===pair)url.searchParams.delete('only')
 else url.searchParams.set('only',wear?'kurti':'earrings')
 return url
}
function update(){
 $('warning').textContent=''
 $('wear').checked=wear;$('pair').checked=pair
 $('chooseSize').hidden=!wear
 for(const [id,prefix,enabled] of [[dress,'dress',wear],[jewel,'pair',pair]]){
  const info=products[id]
  $(prefix+'Name').textContent=info.name
  $(prefix+'Info').textContent=info.detail
  $(prefix+'Price').textContent=money(info.price)
  const set=id===dress?'dresses':'jewels'
  for(const btn of $(set).children)btn.setAttribute('aria-pressed',enabled&&btn.dataset.id===id)
 }
 sizeControls()
 const total=(wear?products[dress].price:0)+(pair?products[jewel].price:0)
 const btn=$('addLook')
 btn.disabled=!total
 btn.firstElementChild.textContent=wear&&pair?'Add both to bag':wear?'Add kurti to bag':pair?'Add earrings to bag':'Select a piece'
 btn.lastElementChild.textContent=money(total)
 if(pair&&!remaining(jewel))$('warning').textContent='All available pairs are in your bag. Choose another pair or uncheck earrings.'
 if(wear&&!sizes.some(s=>remaining(dress,s)))$('warning').textContent='This kurti is unavailable. Choose a different one or uncheck the kurti.'
 btn.disabled||=!!$('warning').textContent
 $('status').textContent=[wear&&products[dress].name,pair&&products[jewel].name,money(total)].filter(Boolean).join(' · ')
 if(wear||pair)history.replaceState(null,'',lookUrl())
 updateStage()
}
function motionOff(){return onModel||studio?.paused}
function bringIntoView(){
 if(mobile.matches&&$('display').getBoundingClientRect().top < -8)
  window.scrollTo({top:0,behavior:motionOff()?'instant':'smooth'})
}
function select(id){
 if(kurtis.includes(id)){
  if(dress!==id)size=''
  dress=id;wear=true;detail=false
 }else{
  jewel=id;pair=true;detail=wear
 }
 update();bringIntoView()
}
$('wear').onchange=e=>{wear=e.target.checked;detail=false;update();bringIntoView()}
$('pair').onchange=e=>{pair=e.target.checked;detail=pair&&wear;update();if(pair)bringIntoView()}
$('closer').onclick=()=>{detail=!detail;updateStage();bringIntoView()}
const other=(list,prev)=>list[(list.indexOf(prev)+1+Math.floor(Math.random()*(list.length-1)))%list.length]
$('random').onclick=()=>{
 dress=other(kurtis,dress);jewel=other(pairs,jewel);size='';detail=false;wear=pair=true;update()
}
function open(title,html){
 $('popTitle').textContent=title
 $('popBody').innerHTML=html
 if(!pop.open)pop.showModal()
 pop.scrollTop=0
}
function browse(which){
 const isDress=which==='kurti'
 open(isDress?'Kurtis':'Earrings','<div class="gridlist">'+(isDress?kurtis:pairs).map(id=>{
  const p=products[id]
  return `<button data-id="${id}"><img style="background:${p.tile}" src="${picture(id)}" alt="">${p.name}<small>${money(p.price)}</small></button>`
 }).join('')+'</div>')
}
function guide(cm=false){
 const p=products[dress]
 const fmt=n=>cm?Math.round(n*2.54):n
 open('Size guide',`<h3>${p.name}</h3>
 <p>Sample garment measurements in ${cm?'centimetres':'inches'}. Compare with a kurti you own, laid flat. Double its width across the chest.</p>
 <button class="guide" id="unit">Show ${cm?'inches':'centimetres'}</button>
 <table><thead><tr><th>Size</th><th>Chest</th><th>Length</th><th>Stock</th></tr></thead>
 <tbody>${sizes.map((s,i)=>{
  const left=remaining(dress,s)
  return `<tr><td>${left?'<button data-size="'+s+'">'+s+'</button>':s}</td><td>${fmt(p.fit[i])}</td><td>${fmt(p.length)}</td><td>${left?left+' left':'Unavailable'}</td></tr>`
 }).join('')}</tbody></table><p>Select any available size to return to your look.</p>`)
 $('unit').onclick=()=>guide(!cm)
}
$('guide').onclick=()=>guide()
$('dismiss').onclick=()=>pop.close()
document.addEventListener('click',e=>{
 if(e.target===pop){pop.close();return}
 const btn=e.target.closest('button')
 if(!btn)return
 const {browse:which,id,size:s}=btn.dataset
 if(which)browse(which)
 if(id){pop.close();select(id)}
 if(s){pop.close();size=s;update()}
})
let timer
$('share').onclick=async()=>{
 if(!wear&&!pair)return
 const url=lookUrl();url.searchParams.delete('motion')
 try{
  await navigator.clipboard.writeText(url.href)
  $('toast').textContent='Look link copied'
  clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2200)
 }catch{
  open('Share this look','<p>Copy the link below to reopen this combination.</p><input readonly aria-label="Look link">')
  const input=$('popBody').querySelector('input');input.value=url.href;input.select()
 }
}
$('addLook').onclick=()=>{
 if(wear&&!size){
  $('sizeTitle').textContent='Choose your kurti size'
  $('sizeTitle').className='invalid'
  $('warning').textContent='Select a size to add this kurti.'
  $('sizeOptions').querySelector('button:enabled')?.focus({preventScroll:true})
  $('chooseSize').scrollIntoView({block:'center',behavior:motionOff()?'instant':'smooth'})
  return
 }
 const rows=[]
 if(wear)rows.push({id:dress,size})
 if(pair)rows.push({id:jewel})
 if(!addToBag(rows))update()
}
window.addEventListener('bagchange',update)
update()
