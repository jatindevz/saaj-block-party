import Store from '../../src/presentation/storefront'
import { redirect, notFound } from 'next/navigation'
import { ids, catalog } from '../../src/domain/catalog'
type Context = {
  params: Promise<{ path: string[] }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}
const routes: Record<string, string> = {
  shop: 'All products',
  search: 'Search',
  kurtis: 'Kurtis',
  earrings: 'Earrings',
  product: 'Product',
  wishlist: 'Wishlist',
  bag: 'Shopping bag',
  checkout: 'Checkout',
  account: 'Account',
  orders: 'My orders',
  help: 'Help & delivery',
}
export async function generateMetadata({ params }: Context) {
  const {
    path: [page, id],
  } = await params
  return {
    title:
      (page === 'product' && ids.includes(id) ? catalog[id].name : routes[page] || 'Shop') + ' · saaj',
  }
}
export default async function Page({ params, searchParams }: Context) {
  const { path } = await params,
    [page, id] = path
  const query = await searchParams
  const args = new URLSearchParams()
  for (const [key, val] of Object.entries(query)) if (typeof val === 'string') args.set(key, val)
  if (['shop-the-look.html', 'block-party.html', 'index.html'].includes(page))
    redirect('/' + (page === 'index.html' ? '' : page.slice(0, -5)) + '?' + args)
  if (
    !Object.hasOwn(routes, page) ||
    path.length > 2 ||
    (id && !['product', 'orders'].includes(page)) ||
    (page === 'product' && !ids.includes(id))
  )
    notFound()
  return <Store page={page} id={id} query={args.toString()} />
}
