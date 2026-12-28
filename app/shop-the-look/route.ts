import html from '../../src/presentation/templates/shop-the-look.html?raw'
export function GET() {
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
