import catalog from '../../../lib/items.json'
export function GET(){
 return Response.json(catalog,{headers:{'Cache-Control':'public, max-age=60'}})
}
