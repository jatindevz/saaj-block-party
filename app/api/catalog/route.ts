import catalog from '../../../src/domain/items.json'
export function GET() {
  return Response.json(catalog, { headers: { 'Cache-Control': 'public, max-age=60' } })
}
