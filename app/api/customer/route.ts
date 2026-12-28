import {env} from 'cloudflare:workers'
import {getChatGPTUser} from '../../chatgpt-auth'
import {checkout,ids,type Order} from '../../../lib/store'
export const dynamic='force-dynamic'
function send(data:unknown,status=200){
 return Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
}
function orders(owner:string){
 return env.DB.prepare('SELECT id,created,items,total,delivery,cancelled FROM demo_orders WHERE owner=? ORDER BY created DESC LIMIT 100').bind(owner)
}
function unpack(row:Record<string,unknown>){
 return {...row,items:JSON.parse(String(row.items))} as Order
}
export async function GET(){
 const user=await getChatGPTUser()
 if(!user)return send(null)
 const [history,saved]=await env.DB.batch<Record<string,unknown>>([orders(user.userId),env.DB.prepare('SELECT product FROM wishlist WHERE owner=? ORDER BY saved DESC').bind(user.userId)])
 return send({name:user.displayName,saved:saved.results.map(r=>r.product),orders:history.results.map(unpack)})
}
export async function POST(req:Request){
 if(req.headers.get('content-type')!=='application/json'||req.headers.get('x-saaj-store')!=='1'||req.headers.get('sec-fetch-site')==='cross-site')return send({error:'Unsupported request'},403)
 const body=await req.text()
 if(body.length>8192)return send({error:'Too many items'},413)
 let data
 try{data=JSON.parse(body)}catch{return send({error:'Invalid data'},400)}
 const user=await getChatGPTUser()
 if(data?.action==='preview'){
  const order=checkout(data.items,data.delivery,data.key)
  if(!order||order.total!==data.total)return send({error:'Your bag or price changed. Review the bag and try again.'},409)
  if(!user&&!data.signedIn)return send({order})
  if(user&&data.signedIn){
   const owner=user.userId
   const [,stored]=await env.DB.batch<Record<string,unknown>>([
    env.DB.prepare('INSERT OR IGNORE INTO demo_orders (owner,id,created,items,total,delivery) VALUES(?,?,?,?,?,?)').bind(owner,order.id,order.created,JSON.stringify(order.items),order.total,order.delivery),
    env.DB.prepare('SELECT id,created,items,total,delivery,cancelled FROM demo_orders WHERE owner=? AND id=?').bind(owner,order.id)
   ])
   return send({order:unpack(stored.results[0])})
  }
  return send({error:'Your sign-in changed. Please refresh before continuing.'},409)
 }
 if(!user)return send({error:'Sign in again to save changes.'},401)
 if(data?.action==='wish'&&ids.includes(data.id)&&typeof data.save==='boolean'){
  const sql=data.save?'INSERT OR IGNORE INTO wishlist (owner,product,saved) VALUES (?,?,?)':'DELETE FROM wishlist WHERE owner=? AND product=?'
  await env.DB.prepare(sql).bind(user.userId,data.id,...(data.save?[Date.now()]:[])).run()
  return send({ok:true})
 }
 if(data?.action==='cancel'&&typeof data.id==='string'){
  const result=await env.DB.prepare('UPDATE demo_orders SET cancelled=? WHERE owner=? AND id=? AND cancelled IS NULL').bind(Date.now(),user.userId,data.id).run()
  return result.meta.changes?send({ok:true}):send({error:'Order unavailable. Please refresh.'},409)
 }
 return send({error:'Unsupported action'},400)
}
