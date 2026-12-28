import {products,kurtis,pairs,sizes,money,stock,picture} from './catalog.js'

const drawer=document.querySelector('#drawer'), contents=document.querySelector('#contents'), actions=document.querySelector('#actions')
const count=document.querySelector('#count'), title=document.querySelector('#drawer-title')
const key='saaj:collection'
let bag=[]
function read(){
 try{
  const data=JSON.parse(localStorage.getItem(key)||'[]')
  if(Array.isArray(data))bag=data.filter(r=>r&&Number.isSafeInteger(r.n)&&r.n>0&&
   (kurtis.includes(r.id)?sizes.includes(r.size):pairs.includes(r.id)&&r.size===''))
 }catch{}
 count.textContent=bag.reduce((n,r)=>n+r.n,0)
}
function save(){
 count.textContent=bag.reduce((n,r)=>n+r.n,0)
 try{localStorage.setItem(key,JSON.stringify(bag))}catch{}
 window.dispatchEvent(new Event('bagchange'))
}
read()
function refresh(){
 read()
 if(drawer.open)render()
 window.dispatchEvent(new Event('bagchange'))
}
window.addEventListener('storage',e=>{if(e.key===key)refresh()})
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
export function remaining(id,size=''){
 return Math.max(0,stock(id,size)-(bag.find(r=>r.id===id&&r.size===size)?.n||0))
}
function render(){
 title.textContent='Your bag'
 const total=bag.reduce((a,r)=>a+products[r.id].price*r.n,0)
 contents.innerHTML=bag.length?bag.map(({id,size,n},i)=>{
  const {name,price,tile}=products[id],limit=remaining(id,size)===0
  return `<div class="item">
   <img src="${picture(id)}" alt="" style="background:${tile}" class="${size?'':'petal'}">
   <div><h3>${name}</h3><p>${money(price*n)}</p>
   <p class="detail">${size?'Size '+size:'One pair'}${limit?' · Stock limit reached':''}</p>
   <div class="item-actions"><div class="quantity">
    <button aria-label="Decrease ${name} quantity" data-change="-1" data-index="${i}">−</button>${n}
    <button aria-label="Increase ${name} quantity" data-change="1" data-index="${i}" ${limit?'disabled':''}>+</button>
   </div><button data-index="${i}" data-change="remove" class="subtle">Remove</button></div></div></div>`
 }).join(''):'<p class="empty">Your bag is empty.</p>'
 actions.innerHTML=(bag.length?`<div class="total"><span>Subtotal</span><span>${money(total)}</span></div>
  <p class="note"><a href="/bag" style="text-decoration:underline">Edit bag</a> · Preview store</p><a class="solid" href="/checkout" style="display:flex;align-items:center;justify-content:center;margin:12px 0">Checkout</a>`:'')+
  '<button class="solid" style="background:transparent;color:inherit;text-decoration:underline" data-action="continue">'+(bag.length?'Continue exploring':'Shop the look')+'</button>'
}
function showBag(){
 render();drawer.showModal();drawer.scrollTop=0
}
export function addToBag(items){
 if(!items.length||items.some(({id,size})=>!remaining(id,size)))return false
 items.forEach(({id,size=''})=>{
  const old=bag.find(r=>r.id===id&&r.size===size)
  if(old)old.n++
  else bag.push({id,size,n:1})
 })
 save();showBag();return true
}
document.addEventListener('click',e=>{
 const op=e.target.closest('[data-shop]')?.dataset.shop
 if(!op)return
 if(op==='bag')return showBag()
 const active=e.target.closest('#stage')?.dataset.design
 const dress=op==='flare'||active==='flare'?'flare':'kurti'
 const opts=new URLSearchParams({kurti:dress})
 if(op!=='both')opts.set('only',op==='earring'?'earrings':'kurti')
 if(new URLSearchParams(location.search).get('motion')==='on')opts.set('motion','on')
 location.assign('/shop-the-look?'+opts)
})
drawer.querySelector('#close').onclick=()=>drawer.close()
drawer.addEventListener('click',e=>{
 if(e.target===drawer){drawer.close();return}
 const {action,change,index}=e.target.closest('button')?.dataset||{}
 if(action==='continue'){
  drawer.close()
  if(!bag.length&&!document.querySelector('#fitting'))location.assign('/shop-the-look')
 }
 if(change){
  const r=bag[+index]
  if(change==='1'&&!remaining(r.id,r.size))return
  if(change==='remove'||(r.n+=Number(change))<1)bag.splice(+index,1)
  save();render()
  const focus=drawer.querySelector('[data-index="'+index+'"][data-change="'+change+'"]:enabled')||drawer.querySelector('[data-index="'+index+'"]')||drawer.querySelector('#close')
  focus.focus({preventScroll:true})
 }
})
