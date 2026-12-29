import { strict as assert } from 'node:assert'
const vercel = process.argv.includes('--vercel')
const url = vercel ? 'http://127.0.0.1:5118' : 'http://127.0.0.1:5173'
for (const path of [
  '/',
  '/shop',
  '/kurtis',
  '/earrings',
  '/shop-the-look?kurti=palm',
  '/block-party',
  '/product/flare',
  '/account',
  '/bag',
  '/checkout',
  '/orders',
  '/help',
  '/api/catalog',
  '/wishlist',
  '/search?q=red',
]) {
  const r = await fetch(url + path)
  const t = await r.text()
  console.log(path, r.status, t.length, t.match(/<title>([^<]*)/)?.[1] || '')
  assert.equal(r.status, 200)
  if (path === '/') {
    const pieces = [...t.matchAll(/<button[^>]*data-piece="([^"]+)"/g)].map((m) => m[1])
    assert.deepEqual(pieces, ['kurti', 'earring', 'earring', 'flare'])
  }
}
for (const file of [
  'main.js',
  'motion.js',
  'hotspots.js',
  'studio.js',
  'assets/three.js',
  'look.js',
  'turntable.js',
]) {
  const res = await fetch(url + '/' + file)
  assert.equal(res.status, 200, file)
  assert.match(res.headers.get('content-type') || '', /javascript/, file)
  await res.body?.cancel()
}
const get = async (cookie = '') => {
  const r = await fetch(url + '/api/customer', { headers: { cookie } })
  if (!r.ok) console.log((await r.clone().text()).slice(0, 260))
  assert.equal(r.status, 200)
  return r.json()
}
const post = async (body, status = 200, cookie = '') => {
  const r = await fetch(url + '/api/customer', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', 'x-saaj-store': '1', cookie },
  })
  if (r.status !== status) console.log((await r.clone().text()).slice(0, 260))
  assert.equal(r.status, status)
  return r.json()
}
assert.equal(await get(), null)
const order = {
  action: 'preview',
  items: [{ id: 'kurti', n: 1, size: 'L' }],
  key: crypto.randomUUID(),
  total: 1969,
  delivery: 'standard',
}
assert.equal((await post(order)).order.total, 1969)
await post({ ...order, total: 1 }, 409)
await post({ ...order, items: [{ id: 'kurti', n: 100, size: 'XS' }] }, 409)
await post({ ...order, items: [...order.items, ...order.items] }, 409)
await post({ action: 'wish', id: 'palm', save: true }, 401)
if (vercel) {
  await post({ ...order, signedIn: true }, 409)
  assert.equal(await get(), null)
  console.log('Vercel storefront and guest checkout checks passed.')
} else {
  const sign = await fetch(url + '/signin-with-chatgpt?return_to=/account', { redirect: 'manual' })
  const cookie = sign.headers.get('set-cookie')?.split(';')[0]
  assert.ok(cookie)
  const user = await get(cookie)
  assert.ok(user?.name)
  await post({ action: 'wish', id: 'palm', save: true }, 200, cookie)
  assert((await get(cookie)).saved.includes('palm'))
  await post({ action: 'wish', id: 'palm', save: false }, 200, cookie)
  for (let i = 0; i < 2; i++) await post({ ...order, signedIn: true }, 200, cookie)
  assert.equal((await get(cookie)).orders.filter((o) => o.id === order.key).length, 1)
  await post({ action: 'cancel', id: order.key }, 200, cookie)
  assert((await get(cookie)).orders.find((o) => o.id === order.key).cancelled)
  assert.equal(await get(), null)
  console.log(
    'Passed guest and local signed-in checkout, wishlists, stock, server pricing, repeat submit and cancellation checks',
  )
}
