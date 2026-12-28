'use client'
import {useState,useEffect,memo} from 'react'
import {ShoppingBag,UserRound,Search,Heart,Menu,ChevronRight} from 'lucide-react'
import {catalog,ids,money,matches,isDress} from '../lib/store'
import {StoreProvider,useShop} from './session'
import {CardRow,Listing,Product,Quick,Thumb,Modal,Flower} from './shop-ui'
import {Cart,Checkout,Account,Orders,Help} from './shopping'

const links=[['/shop','Shop all'],['/kurtis','Kurtis'],['/earrings','Earrings'],['/shop-the-look','Shop the look']]
function SearchBar({initial,focus=false}:{initial:string,focus?:boolean}){
 const [q,setQ]=useState(initial),[open,setOpen]=useState(focus)
 const results=ids.filter(id=>matches(id,q)).slice(0,5)
 return <form className="search" action="/search" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}} onFocus={()=>setOpen(true)} onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);e.currentTarget.querySelector('input')?.blur()}}}>
 <button aria-label="Search"><Search/></button>
 <input autoFocus={focus} type="search" name="q" placeholder="Search kurtis, earrings and more" aria-label="Search products" value={q} onChange={e=>{setQ(e.target.value);setOpen(true)}} maxLength={80} autoComplete="off"/>
 {open&&<div className="suggestions">
 <b>{q.trim()?'Matching pieces':'Popular searches'}</b>
 {!q.trim()?<div className="wrap">{['Floral','Jhumkas','Cotton','Festive'].map(v=><a className="chip" key={v} href={'/search?q='+v}>{v}</a>)}</div>:
 results.length?results.map(id=><a key={id} href={'/product/'+id} className="suggest"><Thumb id={id}/><span>{catalog[id].name}</span><b>{money(catalog[id].price)}</b></a>):<p>No results. Try a colour or style.</p>}
 <a className="under" href={q.trim()?'/search?q='+encodeURIComponent(q):'/shop'}>{q.trim()?'See all results':'Explore all pieces'}</a></div>}
 </form>
}
function Header({page,term}:{page:string,term:string}){
 const {bag,saved}=useShop(),[menu,setMenu]=useState(false),[searching,setSearching]=useState(false)
 const home=page==='home'
 const count=bag.reduce((s,r)=>s+r.n,0)
 return <>
 <a className="skip" href={home?"/shop":"#main"}>{home?"Skip to shop":"Skip to content"}</a>
 {!home&&<div className="ribbon"><span>Preview store</span><a href="/help"><Flower/>Free delivery on orders of ₹1,999 and above<Flower/></a><a className="helpLink" href="/help">Help &amp; delivery</a></div>}
 <header className={home?"mast homeMast":"mast"}><div className="inner navInner">
 <button className="mobileMenu tool" aria-label="Open menu" onClick={()=>setMenu(true)}><Menu/></button>
 <a className="logo" href="/" aria-label="Saaj home">saaj</a>
 <nav aria-label="Main menu">{links.map(([path,text])=><a key={path} aria-current={'/'+page===path?'page':undefined} href={path}>{text}</a>)}</nav>
 {!home&&<SearchBar initial={term}/>}
 {home&&<a href="/shop" className="shopShortcut">Shop all</a>}
 <div className="tools">
 {home&&<button className="tool" aria-label="Search products" onClick={()=>setSearching(true)}><Search/></button>}
 <a className="tool" href="/account" aria-label="My account" title="My account"><UserRound/></a>
 <a className="tool" href="/wishlist" aria-label={'Wishlist, '+saved.length+(saved.length===1?' item':' items')} title="Wishlist"><Heart/>{!!saved.length&&<i/>}</a>
 <a className="tool" href="/bag" aria-label={'Bag, '+count+(count===1?' item':' items')} title="Shopping bag"><ShoppingBag/><em>{count}</em></a>
 </div></div></header>
 {searching&&<Modal title="Search" close={()=>setSearching(false)}><div className="homeSearch"><SearchBar initial="" focus/></div></Modal>}
 {menu&&<Modal title="Explore saaj" close={()=>setMenu(false)}><nav className="mobileLinks">{[...links,['/block-party','3D lookbook'],['/account','My account'],['/orders','My orders'],['/help','Help & delivery']].map(([path,text])=><a key={path} href={path}>{text}<ChevronRight/></a>)}</nav></Modal>}
 </>
}
const Scene=memo(function Scene({stage,open}:{stage:string,open:(id:string)=>void}){
 useEffect(()=>{
  // Read the same names and prices as Quick add, including the unit for jewellery.
  document.querySelectorAll<HTMLButtonElement>('.campaign .hotspot').forEach(button=>{
   const id=button.dataset.piece!,p=catalog[id]
   const label=p.name+' · '+money(p.price)+(isDress(id)?'':' per pair')
   button.setAttribute('aria-label','Shop '+label)
   button.setAttribute('aria-haspopup','dialog')
   button.dataset.label=label
  })
  if(document.querySelector('script[data-campaign]'))return
  const script=document.createElement('script')
  script.type='module';script.src='/main.js?v=hotspots';script.dataset.campaign='true'
  document.body.appendChild(script)
 },[])

 return <div className="campaign" onClick={event=>{
  const button=(event.target as Element).closest<HTMLButtonElement>('.hotspot')
  if(button&&!button.hidden&&button.dataset.piece)open(button.dataset.piece)
 }} dangerouslySetInnerHTML={{__html:stage}}/>
})
function Home({stage}:{stage:string}){
 const {history,setQuick}=useShop()
 return <>
 <Scene stage={stage} open={setQuick}/>
 <div className="inner">
 <CardRow title="Fresh picks" products={['flare','palm','orbit','sorbet','kurti','saffron','midnight','earring','jhumka']} href="/shop"/>
 <section className="edits">
 <a href="/shop-the-look" className="edit"><img src="/assets/kurti.webp" alt="" loading="lazy"/><img src="/assets/orbit.webp" alt="" loading="lazy"/><h2>Shop the look</h2><p>Try a kurti with different earrings.</p><span className="primary">Style an outfit</span></a>
 <a href="/kurtis" className="edit"><img src="/assets/party.webp" alt="" loading="lazy"/><h2>All kurtis</h2><p>Explore every cut and print.</p><span className="primary">Shop kurtis</span></a>
 </section>
 <CardRow title="Earring edit" products={['earring','jhumka','orbit']} href="/earrings"/>
 {!!history.length&&<CardRow title="Recently viewed" products={history}/>}
 </div>
 </>
}
function Footer(){
 return <footer><div className="inner"><a className="logo" href="/">saaj</a><div><b>Shop</b>{links.map(([href,text])=><a href={href} key={href}>{text}</a>)}<a href="/block-party">3D lookbook</a></div>
 <div><b>Your space</b><a href="/account">Account</a><a href="/wishlist">Wishlist</a><a href="/bag">Bag</a><a href="/orders">My orders</a></div>
 <div><b>Here to help</b><a href="/help#sizes">Finding your size</a><a href="/help#delivery">Delivery</a><a href="/help#returns">Returns</a><a href="/help#privacy">Data &amp; privacy</a></div>
 <small>Preview store · AI styling images and sample stock. Demo orders have no payments or deliveries.</small></div></footer>
}
export default function Store({page,id='',query='',stage=''}:{page:string,id?:string,query?:string,stage?:string}){
 const params=new URLSearchParams(query)
 return <StoreProvider product={page==='product'?id:undefined}>
 <Header page={page} term={params.get('q')||''}/>
 <main id="main">{page==='home'?<Home stage={stage}/>:page==='product'?<Product id={id}/>:page==='bag'?<Cart/>:page==='checkout'?<Checkout query={params}/>:page==='account'?<Account/>:page==='orders'?<Orders id={id}/>:page==='help'?<Help/>:<Listing page={page} query={params}/>}</main>
 <Footer/><Quick/>
 </StoreProvider>
}
