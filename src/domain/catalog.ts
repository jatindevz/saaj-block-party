import data from './items.json'
export const { kurtis, pairs, sizes } = data
export const ids = [
  'kurti',
  'sorbet',
  'jhumka',
  'palm',
  'flare',
  'earring',
  'midnight',
  'saffron',
  'orbit',
]
type Product = {
  name: string
  price: number
  detail: string
  shade: string
  tile: string
  stock: number | number[]
  fit?: number[]
  length?: number
}
export const catalog: Record<string, Product> = data.products
type Description = {
  color: string
  material: string
  occasion: string
  copy: string
  pair: string
  background: string
  keywords: string
}
export const extra: Record<string, Description> = {
  kurti: {
    color: 'Ivory',
    material: 'Cotton',
    occasion: 'Everyday',
    copy: 'Oversized cobalt flowers meet a striped split neckline. Side slits and three-quarter sleeves keep this straight cut easy to move in.',
    pair: 'orbit',
    background: '#ffcf60',
    keywords: 'cream white daisy blue flower printed office',
  },
  flare: {
    color: 'Red',
    material: 'Cotton blend',
    occasion: 'Festive',
    copy: 'A square neckline and puff sleeves frame a fitted bodice. The full Anarkali skirt opens out into a wide, patterned border.',
    pair: 'jhumka',
    background: '#ffbbce',
    keywords: 'anarkali party wedding ethnic red long',
  },
  sorbet: {
    color: 'Pink',
    material: 'Cotton blend',
    occasion: 'Brunch',
    copy: 'A wrap neckline, flared bell sleeves and a peplum hem. Bright orange trim follows the curves of this short fuchsia kurti.',
    pair: 'earring',
    background: '#ffc69e',
    keywords: 'orange pink short floral top peplum',
  },
  palm: {
    color: 'Green',
    material: 'Cotton',
    occasion: 'Brunch',
    copy: 'Bold wavy stripes flow down a sleeveless A-line silhouette and meet a cobalt palm print at the hem.',
    pair: 'jhumka',
    background: '#cbb9fc',
    keywords: 'blue white wave stripes holiday long tropical',
  },
  midnight: {
    color: 'Black',
    material: 'Viscose blend',
    occasion: 'Festive',
    copy: 'Gold embroidery at the neckline, cuffs and hem picks up the tiny stars scattered across this long black kurti.',
    pair: 'jhumka',
    background: '#ffaca9',
    keywords: 'evening party long gold black wedding ethnic',
  },
  saffron: {
    color: 'Yellow',
    material: 'Cotton',
    occasion: 'Everyday',
    copy: 'Two playful tiers, gathered sleeves and a square neck give the mango paisley print a little extra bounce.',
    pair: 'orbit',
    background: '#a9d9ff',
    keywords: 'orange pink mango yellow paisley short casual',
  },
  earring: {
    color: 'Silver',
    material: 'Silver-tone alloy',
    occasion: 'Everyday',
    copy: 'Each hammered flower ends in a fringe of tiny silver-tone drops. A curved hook lets the petals move with you.',
    pair: 'sorbet',
    background: '#fec4db',
    keywords: 'silver drop floral flower dangling hooks',
  },
  jhumka: {
    color: 'Gold',
    material: 'Gold-tone alloy',
    occasion: 'Festive',
    copy: 'A ruby-coloured floral stud tops a patterned dome. A fringe of pearl-like beads catches the light as you move.',
    pair: 'palm',
    background: '#a8e3d6',
    keywords: 'traditional jhumka jhumki red gold pearl wedding bells',
  },
  orbit: {
    color: 'Blue',
    material: 'Enamel and alloy',
    occasion: 'Brunch',
    copy: 'A teal stud holds a bold cobalt hoop, with slim gold-tone bands around its edge. A natural match for In Bloom.',
    pair: 'kurti',
    background: '#ffe188',
    keywords: 'blue round hoop stud teal gold',
  },
}
export const money = (n: number) => '₹' + n.toLocaleString('en-IN')
export const isDress = (id: string) => kurtis.includes(id)
export function stock(id: string, size = '') {
  const n = catalog[id]?.stock
  return Array.isArray(n) ? n[sizes.indexOf(size)] || 0 : !size ? n || 0 : 0
}
export function look(id: string) {
  const dress = isDress(id) ? id : extra[id].pair,
    pair = isDress(id) ? extra[id].pair : id
  return '/shop-the-look?kurti=' + dress + '&pair=' + pair
}
export function matches(id: string, query: string) {
  const p = catalog[id],
    e = extra[id]
  const hay = [
    p.name,
    p.detail,
    e.material,
    e.color,
    e.keywords,
    e.occasion,
    isDress(id) ? 'kurtis kurtas' : 'earrings jewellery accessories',
  ]
    .join(' ')
    .toLowerCase()
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((term) => hay.includes(term.replace(/s$/, '')))
}
