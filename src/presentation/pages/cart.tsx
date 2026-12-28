import { Plus, Truck, Minus } from 'lucide-react'
import { catalog, extra, ids, sizes, money, stock } from '../../domain/catalog'
import { useShop } from '../state/session'
import { Thumb, Empty } from '../components/ui'
import { CardRow } from '../components/product-cards'
import { totals, type Row } from '../../domain/orders'
import { Title, Summary } from '../components/order-summary'

function CartLine({ row, index }: { row: Row; index: number }) {
  const { bag, save, saved, toggle, notify } = useShop()
  const { id, size, n } = row,
    p = catalog[id]
  function edit(qty: number, next = size) {
    const copy = bag.map((r) => ({ ...r }))
    if (qty === 0) copy.splice(index, 1)
    else copy[index] = { id, size: next, n: qty }
    if (!save(copy)) notify('Choose another size or quantity.')
  }
  return (
    <article className="cartLine">
      <a href={'/product/' + id}>
        <Thumb id={id} />
      </a>
      <div>
        <div className="between">
          <a className="itemName" href={'/product/' + id}>
            {p.name}
          </a>
          <b>{money(p.price * n)}</b>
        </div>
        <p>
          {extra[id].color} · {size ? 'Kurti' : 'One pair'}
        </p>
        <div className="lineControls">
          {size && (
            <label>
              Size{' '}
              <select
                value={size}
                aria-label={'Size for ' + p.name}
                onChange={(e) => edit(n, e.target.value)}
              >
                {sizes.map((s) => (
                  <option
                    key={s}
                    disabled={
                      stock(id, s) < n || bag.some((r, i) => i !== index && r.id === id && r.size === s)
                    }
                  >
                    {s}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="qty">
            <button aria-label={'Decrease ' + p.name} disabled={n <= 1} onClick={() => edit(n - 1)}>
              <Minus />
            </button>
            {n}
            <button
              aria-label={'Increase ' + p.name}
              disabled={n >= stock(id, size)}
              onClick={() => edit(n + 1)}
            >
              <Plus />
            </button>
          </div>
        </div>
        <div className="wrap">
          <button className="under" onClick={() => edit(0)}>
            Remove
          </button>
          <button
            className="under"
            onClick={async () => {
              if (saved.includes(id) || (await toggle(id))) edit(0)
            }}
          >
            Move to wishlist
          </button>
        </div>
      </div>
    </article>
  )
}
export function Cart() {
  const { bag, ready } = useShop(),
    { subtotal } = totals(bag)
  const related = ids.filter(
    (id) => bag.some((r) => extra[r.id].pair === id) && !bag.some((r) => r.id === id),
  )
  return (
    <div className="inner page">
      <Title title="Shopping bag" />
      {!ready ? (
        <p>Loading your bag…</p>
      ) : bag.length ? (
        <>
          <div className="flow">
            <div>
              <div className="deliveryBanner">
                <Truck />
                {subtotal >= 1999
                  ? 'You qualify for free standard delivery.'
                  : 'Add ' + money(1999 - subtotal) + ' for free standard delivery.'}
              </div>
              {bag.map((row, i) => (
                <CartLine row={row} index={i} key={row.id + row.size} />
              ))}
              <a className="under" href="/shop">
                Keep shopping
              </a>
            </div>
            <Summary rows={bag}>
              <a href="/checkout" className="primary">
                Proceed to checkout
              </a>
            </Summary>
          </div>
          {!!related.length && <CardRow title="Complete the look" products={related} />}
        </>
      ) : (
        <Empty title="Your bag is empty" text="Explore our collection or put together a look." />
      )}
    </div>
  )
}
