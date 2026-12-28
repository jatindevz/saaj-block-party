'use client'
import {useRef,useState,useEffect,type ReactNode} from 'react'
import {Heart,ChevronLeft,ChevronRight,X,SlidersHorizontal,Plus,ShoppingBag,Truck,Ruler,Check,Share2,ChevronDown,Search,Box} from 'lucide-react'
import {catalog,extra,ids,sizes,isDress,matches,money,stock,look} from '../lib/store'
import {useShop} from './session'

export function Flower({className='',happy=false}:{className?:string,happy?:boolean}){
 return <svg viewBox="-62 -62 124 124" className={className+(happy?' smile':'')} aria-hidden="true">
 <path d="M0-32C9-72 58-49 31-20C70-33 71 22 32 12C65 36 21 68 14 31C7 74-35 59-21 25C-60 54-73 0-32 1C-72-21-27-62-12-30Q-5-23 0-32Z" fill={happy?'#ff96c9':'currentColor'} stroke={happy?'#0a16ab':'none'} strokeWidth="3.5"/>
 {happy?<g stroke="#0913ae" strokeWidth="3.4"><circle r="24" fill="#ffd43b"/><g fill="#0913ae" stroke="none"><ellipse cx="-7" cy="-5" rx="2.6" ry="5.5"/><ellipse cx="7" cy="-5" rx="2.6" ry="5.5"/></g><path d="M-12 5Q0 21 12 5" strokeLinecap="round" fill="none"/></g>:<circle r="12" fill="var(--middle,#fff9ed)"/>}
 </svg>
}
export function Modal({title,close,children}:{title:string,close:()=>void,children:ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=dialog.current!;el.showModal();el.querySelector<HTMLInputElement>('.homeSearch input')?.focus();return ()=>el.close()},[])
 return <dialog ref={dialog} aria-label={title} onCancel={close} onClick={e=>{if(e.target===dialog.current)close()}}><div className="panel">
 <div className="panelTitle"><h2>{title}</h2><button aria-label="Close" onClick={close}><X/></button></div>{children}</div></dialog>
}
export function Thumb({id}:{id:string}){
 return <span className="thumb" style={{background:catalog[id].tile}}><img alt="" src={'/assets/'+id+'.webp'}/></span>
}
export function Breadcrumb({page,category}:{page:string,category?:string}){
 return <div className="crumb"><a href="/">Home</a><ChevronRight/>{category&&<><a href={'/'+category.toLowerCase()}>{category}</a><ChevronRight/></>}<span>{page}</span></div>
}
export function Empty({title,text,link='/shop',button='Shop all pieces'}:{title:string,text:string,link?:string,button?:string}){
 return <section className="empty"><Flower happy/><h2>{title}</h2><p>{text}</p><a className="primary" href={link}>{button}</a></section>
}
export function Wish({id}:{id:string}){
 const {saved,toggle,busy,ready}=useShop(),on=saved.includes(id)
 return <button className="wish" disabled={!ready||busy.includes(id)} aria-label={(on?'Remove from wishlist, ':'Save to wishlist, ')+catalog[id].name} aria-pressed={on} onClick={()=>toggle(id)}><Heart fill={on?'currentColor':'none'}/></button>
}
function Photo({id,view='tile'}:{id:string,view?:string}){
 const dress=isDress(id),onModel=dress&&view!=='product',e=extra[id]
 const worn=!dress&&view==='worn'
 const x=id==='jhumka'?68.18:id==='orbit'?34.69:32.3
 const y=id==='earring'?46.65:48.01
 return <div className={'photo '+(onModel?'model ':worn?'worn ':'still ')+view+' pic-'+id} style={{background:e.background}}>
 {worn?<><img alt={catalog[id].name+' on model'} src={'/assets/photos/ear-'+e.pair+'.webp'}/><img className="placed" alt="" src={'/assets/'+id+'.webp'} style={{left:x+'%',top:y+'%'}}/></>:
 <img src={'/assets/'+(onModel?'photos/':'')+id+'.webp'} alt={catalog[id].name} loading={view==='tile'?'lazy':'eager'}/>}
 </div>
}
function Card({id}:{id:string}){
 const {setQuick}=useShop(),p=catalog[id]
 return <article className="card">
 <a href={'/product/'+id}><Photo id={id}/><div className="cardInfo"><h3>{p.name}</h3><strong>{money(p.price)}</strong><span>{p.detail}</span></div></a>
 <Wish id={id}/><button className="quick" aria-label={'Quick add '+p.name} onClick={()=>setQuick(id)}><Plus/><span>Quick add</span></button>
 </article>
}
export function CardRow({title,products,href}:{title:string,products:string[],href?:string}){
 const ref=useRef<HTMLDivElement>(null)
 function move(dir:number){
  const el=ref.current!
  const px=el.children[1]?.getBoundingClientRect().left-el.children[0].getBoundingClientRect().left
  if(dir>0&&el.scrollLeft+el.clientWidth>=el.scrollWidth-4)el.scrollTo({left:0})
  else if(dir<0&&el.scrollLeft<4)el.scrollTo({left:el.scrollWidth})
  else el.scrollBy({left:dir*px})
 }
 return <section className="row"><div className="rowHeader"><h2>{title}</h2><Flower className="flower"/>
 <div className="rowActions">{href&&<a className="under" href={href}>View all</a>}
 {products.length>4&&<><button aria-label={'Previous '+title} onClick={()=>move(-1)}><ChevronLeft/></button><button aria-label={'Next '+title} onClick={()=>move(1)}><ChevronRight/></button></>}</div></div>
 <div className="rail" ref={ref}>{products.map(id=><Card key={id} id={id}/>)}</div>
 </section>
}
const ranges=['Under ₹1,000','₹1,000 – ₹1,999','₹2,000 and up']
function range(id:string){return ranges[Math.min(2,Math.floor(catalog[id].price/1000))]}
export function Listing({page,query}:{page:string,query:URLSearchParams}){
 const {saved,ready}=useShop()
 const term=query.get('q')?.trim()||'',wish=page==='wishlist'
 const title=wish?'Wishlist':page==='kurtis'?'Kurtis':page==='earrings'?'Earrings':term?'Results for “'+term+'”':'Shop all'
 const base=(wish?saved:ids).filter(id=>(page==='kurtis'?isDress(id):page==='earrings'?!isDress(id):true)&&matches(id,term))
 const [open,setOpen]=useState(false),[filters,setFilters]=useState<string[]>(query.getAll('filter').flatMap(f=>f.split('|')))
 const [sort,setSort]=useState(query.get('sort')||'featured')
 const groups:Record<string,string[]>={
  Category:[...new Set(base.map(id=>isDress(id)?'Kurtis':'Earrings'))],
  Size:sizes,Price:ranges,Colour:[...new Set(base.map(id=>extra[id].color))],Occasion:[...new Set(base.map(id=>extra[id].occasion))]
 }
 if(groups.Category.length===1)delete groups.Category
 if(!base.some(isDress))delete groups.Size
 function sync(next:string[],order:string){
  setFilters(next);setSort(order)
  const url=new URL(location.href)
  if(next.length)url.searchParams.set('filter',next.join('|'));else url.searchParams.delete('filter')
  if(order==='featured')url.searchParams.delete('sort');else url.searchParams.set('sort',order)
  history.replaceState(null,'',url)
 }
 const pick=(v:string)=>sync(filters.includes(v)?filters.filter(s=>s!==v):[...filters,v],sort)
 const shown=base.filter(id=>Object.entries(groups).every(([key,values])=>{
  const selected=values.filter(v=>filters.includes(v))
  if(!selected.length)return true
  if(key==='Size')return isDress(id)&&selected.some(s=>stock(id,s)>0)
  return selected.includes(key==='Category'?(isDress(id)?'Kurtis':'Earrings'):key==='Price'?range(id):key==='Colour'?extra[id].color:extra[id].occasion)
 }))
 if(sort==='low'||sort==='high')shown.sort((a,b)=>(catalog[a].price-catalog[b].price)*(sort==='low'?1:-1))
 if(sort==='name')shown.sort((a,b)=>catalog[a].name.localeCompare(catalog[b].name))
 const controls=<div className="filters">{Object.entries(groups).map(([key,opts])=><fieldset key={key}><legend>{key}</legend><div className="wrap">
 {opts.map(v=><button className="chip" key={v} onClick={()=>pick(v)} aria-pressed={filters.includes(v)}>{v}</button>)}</div></fieldset>)}
 <div className="between"><button className="under" onClick={()=>sync([],sort)}>Clear all</button><button className="primary" onClick={()=>setOpen(false)}>Show {shown.length} {shown.length===1?'item':'items'}</button></div></div>
 return <div className="inner page"><Breadcrumb page={title}/>
 <div className="pageTop"><h1>{title}</h1><span className="muted" aria-live="polite">{shown.length} {shown.length===1?'piece':'pieces'}</span>
 {!!base.length&&<div className="listTools">
 <button className="outline" onClick={()=>setOpen(true)}><SlidersHorizontal/>Filters{filters.length?' ('+filters.length+')':''}</button>
 <label className="sort"><select aria-label="Sort products" value={sort} onChange={e=>sync(filters,e.target.value)}>
 <option value="featured">Featured</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option><option value="name">Name, A to Z</option>
 </select><ChevronDown/></label></div>}</div>
 {!!filters.length&&<div className="wrap applied">{filters.map(v=><button className="chip" key={v} onClick={()=>pick(v)}>{v}<X/></button>)}<button className="under" onClick={()=>sync([],sort)}>Clear all</button></div>}
 {wish&&!ready?<p>Loading wishlist…</p>:shown.length?<div className="grid">{shown.map(id=><Card id={id} key={id}/>)}</div>:wish&&!base.length?<Empty title="Save your favourites" text="Tap a heart to keep a piece here."/>:<Empty title="No pieces found" text="Try a different search or clear your filters."/>}
 {open&&<Modal title="Filters" close={()=>setOpen(false)}>{controls}</Modal>}</div>
}
function Guide({id}:{id:string}){
 const [metric,setMetric]=useState(false),p=catalog[id]
 const unit=(n:number)=>metric?Math.round(n*2.54):n
 return <><p>Compare with a kurti laid flat. Double the width across the chest to find its circumference.</p>
 <button className="under" onClick={()=>setMetric(!metric)}>Show {metric?'inches':'centimetres'}</button>
 <table><thead><tr><th>Size</th><th>Chest ({metric?'cm':'in'})</th><th>Length ({metric?'cm':'in'})</th><th>Stock</th></tr></thead>
 <tbody>{sizes.map((s,i)=><tr key={s}><td>{s}</td><td>{unit(p.fit![i])}</td><td>{unit(p.length!)}</td><td>{stock(id,s)||'Sold out'}</td></tr>)}</tbody></table><p className="muted">Sample garment measurements</p></>
}
function Buy({id,quick=false}:{id:string,quick?:boolean}){
 const {ready,remaining,add,setQuick}=useShop(),dress=isDress(id)
 const [size,setSize]=useState(''),[error,setError]=useState(''),[guide,setGuide]=useState(false),[added,setAdded]=useState(false)
 const available=remaining(id,size)
 function buy(direct=false){
  if(dress&&!size){setError('Choose a size first.');return}
  if(direct){location.assign('/checkout?'+new URLSearchParams({buy:id,size}));return}
  if(!add([{id,size,n:1}]))return
  setAdded(true);setError('')
 }
 return <>
 {dress&&<div className="sizeBlock"><div className="between"><b>{size?'Size '+size:'Select size'}</b><button className="under fit" onClick={()=>setGuide(true)}><Ruler/> Size guide</button></div>
 <div className="sizeChoices">{sizes.map(s=><button key={s} aria-pressed={s===size} disabled={!stock(id,s)} onClick={()=>{setSize(s);setError('');setAdded(false)}}>{s}</button>)}</div></div>}
 {error&&<p className="error" role="alert">{error}</p>}
 {added&&<p className="success" role="status"><Check/>Added to bag{size?' in '+size:''}</p>}
 {!added&&(!dress||size)&&available<=1&&<p className="muted">{available===1?'Only 1 left':'All available stock is in your bag'}</p>}
 <div className="buyline">
 {added||(!available&&(!dress||size))?<a href="/bag" className="primary"><ShoppingBag/>View bag</a>:<button disabled={!ready} className="primary" onClick={()=>buy()}><ShoppingBag/>Add to bag</button>}
 {quick&&added?<button className="outline" onClick={()=>setQuick('')}>Keep shopping</button>:<button disabled={!ready} className="outline" onClick={()=>buy(true)}>Buy now</button>}
 </div>
 {guide&&<Modal title="Size guide" close={()=>setGuide(false)}><Guide id={id}/></Modal>}
 </>
}
export function Quick(){
 const {quick:id,setQuick}=useShop()
 if(!id)return null
 const p=catalog[id]
 return <Modal title="Quick add" close={()=>setQuick('')}><div className="quickProduct"><Thumb id={id}/><div><h3>{p.name}</h3><p>{p.detail}</p><b>{money(p.price)}{!isDress(id)&&' per pair'}</b></div></div><Buy id={id} quick/><a className="under" href={'/product/'+id}>View product details</a></Modal>
}
export function Product({id}:{id:string}){
 const {notify,history}=useShop()
 const [view,setView]=useState(isDress(id)?'full':'product'),[zoom,setZoom]=useState(false)
 const p=catalog[id],e=extra[id],dress=isDress(id),category=dress?'Kurtis':'Earrings'
 const choices=dress?['full','product','crop']:['product','worn']
 const [pin,setPin]=useState(''),[shipping,setShipping]=useState('')
 async function share(){
  try{await navigator.clipboard.writeText(location.href);notify('Product link copied')}catch{notify('Copy the link from your browser to share.')}
 }
 return <div className="inner page"><Breadcrumb page={p.name} category={category}/>
 <div className="productLayout">
 <section className="gallery" aria-label="Product photos"><div className="galleryThumbs">{choices.map(v=><button key={v} onClick={()=>setView(v)} aria-label={v==='full'?'Full outfit':v==='product'?'Product only':v==='crop'?'Print details':'On model'} aria-pressed={view===v}><Photo id={id} view={v}/></button>)}</div>
 <div className="galleryMain"><button className="expand" aria-label="Enlarge photo" onClick={()=>setZoom(true)}><Photo id={id} view={view}/><span><Search/></span></button><Wish id={id}/><a className="product3d" href={look(id)+"&view=3d&only="+(dress?"kurti":"earrings")}><Box/>View in 3D</a></div>
 </section>
 <section className="productInfo"><div className="between"><span className="kicker">{category}</span><button aria-label="Copy product link" onClick={share}><Share2/></button></div><h1>{p.name}</h1>
 <p className="muted">{p.detail}</p><strong className="price">{money(p.price)}</strong><span className="muted">{dress?'Kurti only':'One pair'} · Preview price</span>
 <Buy id={id}/>
 <a className="pairLink" href={look(id)}><Thumb id={e.pair}/><span><b>Shop the look</b>Try it with {catalog[e.pair].name}</span><ChevronRight/></a>
 <form className="delivery" onSubmit={ev=>{ev.preventDefault();setShipping(/^[1-9][0-9]{5}$/.test(pin)?'Sample estimate for '+pin+' · 3–6 working days. Free from ₹1,999.':'Enter a six-digit Indian PIN code.')}}>
 <label htmlFor="pin"><Truck/>Delivery estimate</label><div><input id="pin" inputMode="numeric" maxLength={6} placeholder="Enter PIN code" value={pin} onChange={ev=>{setPin(ev.target.value);setShipping('')}}/><button>Check</button></div>
 {shipping&&<p role="status">{shipping}</p>}</form>
 <details open><summary>Product details</summary><p>{e.copy}</p><p>{e.color} · {e.material}</p></details>
 <details><summary>Care instructions</summary><p>{dress?'Gentle cold wash with similar colours. Dry in shade. Check the garment label before washing.':'Keep away from perfume and water. Wipe with a soft dry cloth after wear.'}</p></details>
 <details><summary>Delivery &amp; returns</summary><p>Preview orders are for testing only. No payment, shipping or returns are processed. <a className="under" href="/help">Learn more</a></p></details>
 </section></div>
 <CardRow title="You may also like" products={[e.pair,...ids.filter(i=>i!==id&&i!==e.pair&&isDress(i)===dress),...ids.filter(i=>i!==e.pair&&isDress(i)!==dress)].slice(0,6)}/>
 {!!history.length&&<CardRow title="Recently viewed" products={history}/>}
 {zoom&&<Modal title={p.name} close={()=>setZoom(false)}><div className="zoomPhoto"><Photo id={id} view={view}/></div></Modal>}</div>
}
