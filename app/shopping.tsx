'use client'
import {useState,useRef,type ReactNode} from 'react'
import {ChevronRight,Truck,Minus,Plus,Package,ShoppingBag,Heart,CircleCheck,ReceiptText,UserRound} from 'lucide-react'
import {catalog,extra,ids,money,stock,sizes,totals,validRows,type Row,type Order} from '../lib/store'
import {useShop,post,signin} from './session'
import {Empty,Thumb,CardRow,Modal,Breadcrumb} from './shop-ui'

function Title({title}:{title:string}){
 return <><Breadcrumb page={title}/><div className="pageTop"><h1>{title}</h1></div></>
}
function Summary({rows,delivery,children}:{rows:Row[],delivery?:string,children?:ReactNode}){
 const {subtotal,freight,total}=totals(rows,delivery)
 return <aside className="summary">
 <h2>Order summary</h2>
 <div className="between"><span>Subtotal ({rows.reduce((s,r)=>s+r.n,0)})</span><b>{money(subtotal)}</b></div>
 <div className="between"><span>{delivery==='express'?'Express delivery':'Standard delivery'}</span><b>{freight?money(freight):'Free'}</b></div>
 <div className="between total"><b>Total</b><b>{money(total)}</b></div>
 {children}
 <p className="muted">Demo only. No charges or shipments.</p></aside>
}
function CartLine({row,index}:{row:Row,index:number}){
 const {bag,save,saved,toggle,notify}=useShop()
 const {id,size,n}=row,p=catalog[id]
 function edit(qty:number,next=size){
  const copy=bag.map(r=>({...r}))
  if(qty===0)copy.splice(index,1)
  else copy[index]={id,size:next,n:qty}
  if(!save(copy))notify('Choose another size or quantity.')
 }
 return <article className="cartLine"><a href={'/product/'+id}><Thumb id={id}/></a><div>
 <div className="between"><a className="itemName" href={'/product/'+id}>{p.name}</a><b>{money(p.price*n)}</b></div>
 <p>{extra[id].color} · {size?'Kurti':'One pair'}</p>
 <div className="lineControls">{size&&<label>Size <select value={size} aria-label={'Size for '+p.name} onChange={e=>edit(n,e.target.value)}>
 {sizes.map(s=><option key={s} disabled={stock(id,s)<n||bag.some((r,i)=>i!==index&&r.id===id&&r.size===s)}>{s}</option>)}</select></label>}
 <div className="qty"><button aria-label={'Decrease '+p.name} disabled={n<=1} onClick={()=>edit(n-1)}><Minus/></button>{n}
 <button aria-label={'Increase '+p.name} disabled={n>=stock(id,size)} onClick={()=>edit(n+1)}><Plus/></button></div></div>
 <div className="wrap"><button className="under" onClick={()=>edit(0)}>Remove</button>
 <button className="under" onClick={async()=>{if(saved.includes(id)||await toggle(id))edit(0)}}>Move to wishlist</button></div>
 </div></article>
}
export function Cart(){
 const {bag,ready}=useShop(),{subtotal}=totals(bag)
 const related=ids.filter(id=>bag.some(r=>extra[r.id].pair===id)&&!bag.some(r=>r.id===id))
 return <div className="inner page"><Title title="Shopping bag"/>
 {!ready?<p>Loading your bag…</p>:bag.length?<><div className="flow">
 <div><div className="deliveryBanner"><Truck/>{subtotal>=1999?'You qualify for free standard delivery.':'Add '+money(1999-subtotal)+' for free standard delivery.'}</div>
 {bag.map((row,i)=><CartLine row={row} index={i} key={row.id+row.size}/>)}
 <a className="under" href="/shop">Keep shopping</a></div>
 <Summary rows={bag}><a href="/checkout" className="primary">Proceed to checkout</a></Summary>
 </div>{!!related.length&&<CardRow title="Complete the look" products={related}/>}</>:<Empty title="Your bag is empty" text="Explore our collection or put together a look."/>}</div>
}
function Lines({rows}:{rows:Row[]}){
 return <div>{rows.map(({id,size,n})=><a className="receiptItem" href={'/product/'+id} key={id+size}><Thumb id={id}/><span><b>{catalog[id].name}</b><span>{size?'Size '+size+' · ':''}Qty {n}</span></span><b>{money(n*catalog[id].price)}</b></a>)}</div>
}
const example={recipient:'Sample shopper',address:'12 Sample Lane',city:'Mumbai',region:'Maharashtra',pin:'400001'}
export function Checkout({query}:{query:URLSearchParams}){
 const {bag,ready,name,record,save,issue}=useShop()
 const direct=query.get('buy'),size=query.get('size')||''
 const rows=direct?[{id:direct,size,n:1}]:bag
 const [address,setAddress]=useState(example),[delivery,setDelivery]=useState('standard')
 const [review,setReview]=useState(false),[error,setError]=useState(''),[pending,setPending]=useState(false)
 const key=useRef(''), [locked,setLocked]=useState('')
 if(!ready)return <div className="inner page">Loading checkout…</div>
 if(!validRows(rows)||!rows.length)return <Empty title="Nothing to check out" text="Choose a piece and an available size first."/>
 const fingerprint=JSON.stringify([rows,delivery])
 async function confirm(){
  if(pending)return
  if(fingerprint!==locked){setError('Your bag changed. Review the items again.');setReview(false);return}
  setPending(true);setError('')
  try{
   if(!key.current)key.current=crypto.randomUUID()
   const {order}=await post({action:'preview',items:rows,delivery,key:key.current,total:totals(rows,delivery).total,signedIn:!!name})
   record(order)
   if(!direct)save([])
   location.replace('/orders/'+order.id+'?placed=1')
  }catch(e){setPending(false);setError(e instanceof Error?e.message:'Unable to place a demo order.')}
 }
 return <div className="inner page"><Title title="Checkout"/>
 <div className="flow"><div>
 <div className="deliveryBanner"><ReceiptText/><span>This is a demo. Use the sample address below. No payment or real delivery will take place.</span></div>
 <div className="between checkoutTitle"><h2>Delivery address</h2>{review&&<button disabled={pending} className="under" onClick={()=>setReview(false)}>Edit</button>}</div>
 {!review?<form className="addressForm" id="delivery" autoComplete="off" onSubmit={e=>{e.preventDefault();setLocked(fingerprint);setReview(true);setError('');window.scrollTo(0,0)}}>
 {([['recipient','Name'],['address','Street address'],['city','City'],['region','State'],['pin','PIN code']] as const).map(([field,label])=>
 <label key={field}>{label}<input required maxLength={field==='pin'?6:96} pattern={field==='pin'?'[1-9][0-9]{5}':'.*\\S.*'} value={address[field]} onChange={e=>setAddress({...address,[field]:e.target.value})}/></label>)}
 <h2>Delivery option</h2>
 {['standard','express'].map(d=><label className="option" key={d}><input name="delivery" type="radio" checked={delivery===d} onChange={()=>setDelivery(d)}/>
 <span>{d==='standard'?'Standard · 3–6 working days':'Express · 1–2 working days'}</span><b>{totals(rows,d).freight?money(totals(rows,d).freight):'Free'}</b></label>)}
 </form>:<><p>{address.recipient}<br/>{address.address}, {address.city}, {address.region} {address.pin}</p><p>{delivery==='express'?'Express':'Standard'} delivery · Cash on delivery simulation</p></>}
 <h2 className="checkoutTitle">{review?'Review items':'Your items'}</h2><Lines rows={rows}/>
 </div>
 <Summary rows={rows} delivery={delivery}>
 {issue&&<p role="alert">Couldn’t verify your account. <button className="under" onClick={()=>location.reload()}>Reload</button></p>}
 {!name&&!review&&<p>Checking out as a guest. <a className="under" target="_top" href={signin('/checkout?'+query)}>Sign in</a> to keep orders across devices.</p>}
 {error&&<p className="error" role="alert">{error}</p>}
 {review?<button className="primary" disabled={pending||issue} onClick={confirm}>{pending?'Placing order…':'Place demo order'}</button>:<button className="primary" type="submit" form="delivery" disabled={issue}>Review order</button>}
 <a className="under" href={direct?'/product/'+direct:'/bag'}>{direct?'Back to product':'Edit bag'}</a>
 </Summary></div></div>
}
export function Account(){
 const {name,ready,saved,orders,history,issue}=useShop()
 return <div className="inner page"><Title title="My account"/>
 {!ready?<p>Loading account…</p>:<><div className="profile">
 <UserRound/><div><h2>{name||'Guest shopper'}</h2>
 <p>{issue?'Account unavailable. Refresh to try again.':name?'Your wishlist and demo orders follow your account.':'Your guest wishlist and orders stay in this browser. Sign in for a separate, synced profile.'}</p></div>
 <a className="primary" href={name?'/signout-with-chatgpt?return_to=%2Faccount':signin('/account')} target="_top">{name?'Sign out':'Sign in with ChatGPT'}</a>
 </div>
 <nav className="accountLinks">
 <a href="/orders"><Package/>My orders ({orders.length})<ChevronRight/></a>
 <a href="/wishlist"><Heart/>Wishlist ({saved.length})<ChevronRight/></a>
 <a href="/bag"><ShoppingBag/>Shopping bag<ChevronRight/></a>
 <a href="/help"><Truck/>Delivery &amp; help<ChevronRight/></a>
 </nav>{!!history.length&&<CardRow title="Recently viewed" products={history}/>}</>}</div>
}
function orderRef(id:string){return 'SJ-'+id.slice(0,8).toUpperCase()}
export function Orders({id}:{id:string}){
 const {orders,name,ready,add,cancel}=useShop()
 const [confirm,setConfirm]=useState(false),[pending,setPending]=useState(false),[error,setError]=useState('')
 const ord=orders.find(o=>o.id===id)
 if(!ready)return <div className="inner page">Loading orders…</div>
 if(id&&!ord)return <Empty title="Order unavailable" text="Check that you are using the same profile or browser." link="/orders" button="My orders"/>
 if(!ord)return <div className="inner page"><Title title="My orders"/>
 {!name&&<p>Guest orders only appear in this browser. <a href={signin('/orders')} target="_top" className="under">Sign in</a> for your account orders.</p>}
 {orders.length?<div className="history">{orders.map(o=><a className="orderRow" key={o.id} href={'/orders/'+o.id}><Thumb id={o.items[0].id}/><div><strong>{orderRef(o.id)}</strong><p>{o.cancelled?'Cancelled':'Demo confirmed'} · {new Date(o.created).toLocaleDateString('en-IN')}</p></div><b>{money(o.total)}</b><ChevronRight/></a>)}</div>:<Empty title="No orders yet" text="Your demo orders will appear here."/>}</div>
 const {created,items,delivery,cancelled,total}=ord
 return <div className="inner page"><Breadcrumb page={orderRef(id)} category="Orders"/>
 <div className="pageTop"><h1>{cancelled?'Demo order cancelled':'Demo order confirmed'}</h1></div>
 <div className="flow"><div>
 <div className="deliveryBanner"><CircleCheck/>{orderRef(id)} · {new Date(created).toLocaleDateString('en-IN')} · {money(total)}</div>
 <p>Checkout simulation only. No payment was taken and nothing will ship.</p>
 <Lines rows={items}/>
 <div className="wrap"><a className="under" href="/orders">All orders</a>{!cancelled&&<button className="under" onClick={()=>setConfirm(true)}>Cancel demo order</button>}</div>
 </div>
 <Summary rows={items} delivery={delivery}><button className="primary" onClick={()=>{if(add(items))location.assign('/bag')}}>Add again to bag</button><a className="under" href="/shop">Keep shopping</a></Summary>
 </div>
 {confirm&&<Modal title="Cancel demo order?" close={()=>setConfirm(false)}><p>{orderRef(id)} will remain in your order history as cancelled.</p>
 {error&&<p role="alert">{error}</p>}<div className="wrap"><button className="outline" onClick={()=>setConfirm(false)}>Keep order</button><button className="primary" disabled={pending} onClick={async()=>{setPending(true);try{await cancel(id);setConfirm(false)}catch{setError('Unable to cancel. Refresh and try again.')}finally{setPending(false)}}}>Confirm cancellation</button></div></Modal>}</div>
}
export function Help(){
 return <div className="inner page helpPage"><Title title="How can we help?"/>
 <section id="sizes"><h2>Choosing a size</h2><p>On a kurti page, select Size guide. Lay a kurti you love flat, measure across the chest and double that width. Compare the result with the garment measurements in the chart. A crossed-out size has no sample stock.</p></section>
 <section id="delivery"><h2>Delivery &amp; payment</h2><p>This preview simulates Indian delivery. Standard delivery costs ₹79 below ₹1,999. Orders of ₹1,999 or more qualify for free standard delivery. Express delivery is ₹149. Neither option creates a real shipment or charge.</p></section>
 <section id="returns"><h2>Orders &amp; returns</h2><p>Open <a href="/orders">My orders</a>, choose the order and select Cancel demo order. Physical returns and refunds will become relevant once real sales are enabled.</p></section>
 <section id="privacy"><h2>Data &amp; privacy</h2><p>Guest orders, favourites, browsing history and your bag stay in this browser. Signing in keeps a separate wishlist and demo order history linked to your account. Your bag and recently viewed pieces remain on the device. Use the sample address at checkout. Address details are never sent to the order service.</p></section>
 <a className="primary" href="/shop">Continue shopping</a></div>
}
