import { useState } from 'react'
import { ChevronRight, Truck, Share2, Search, Box } from 'lucide-react'
import { catalog, extra, ids, isDress, money, look } from '../../domain/catalog'
import { useShop } from '../state/session'
import { Modal, Thumb, Breadcrumb } from '../components/ui'
import { Wish, Photo, CardRow } from '../components/product-cards'
import { Buy } from '../components/purchase'

export function Product({ id }: { id: string }) {
  const { notify, history } = useShop()
  const [view, setView] = useState(isDress(id) ? 'full' : 'product'),
    [zoom, setZoom] = useState(false)
  const p = catalog[id],
    e = extra[id],
    dress = isDress(id),
    category = dress ? 'Kurtis' : 'Earrings'
  const choices = dress ? ['full', 'product', 'crop'] : ['product', 'worn']
  const [pin, setPin] = useState(''),
    [shipping, setShipping] = useState('')
  async function share() {
    try {
      await navigator.clipboard.writeText(location.href)
      notify('Product link copied')
    } catch {
      notify('Copy the link from your browser to share.')
    }
  }
  return (
    <div className="inner page">
      <Breadcrumb page={p.name} category={category} />
      <div className="productLayout">
        <section className="gallery" aria-label="Product photos">
          <div className="galleryThumbs">
            {choices.map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                aria-label={
                  v === 'full'
                    ? 'Full outfit'
                    : v === 'product'
                      ? 'Product only'
                      : v === 'crop'
                        ? 'Print details'
                        : 'On model'
                }
                aria-pressed={view === v}
              >
                <Photo id={id} view={v} />
              </button>
            ))}
          </div>
          <div className="galleryMain">
            <button className="expand" aria-label="Enlarge photo" onClick={() => setZoom(true)}>
              <Photo id={id} view={view} />
              <span>
                <Search />
              </span>
            </button>
            <Wish id={id} />
            <a className="product3d" href={look(id) + '&view=3d&only=' + (dress ? 'kurti' : 'earrings')}>
              <Box />
              View in 3D
            </a>
          </div>
        </section>
        <section className="productInfo">
          <div className="between">
            <span className="kicker">{category}</span>
            <button aria-label="Copy product link" onClick={share}>
              <Share2 />
            </button>
          </div>
          <h1>{p.name}</h1>
          <p className="muted">{p.detail}</p>
          <strong className="price">{money(p.price)}</strong>
          <span className="muted">{dress ? 'Kurti only' : 'One pair'} · Preview price</span>
          <Buy id={id} />
          <a className="pairLink" href={look(id)}>
            <Thumb id={e.pair} />
            <span>
              <b>Shop the look</b>Try it with {catalog[e.pair].name}
            </span>
            <ChevronRight />
          </a>
          <form
            className="delivery"
            onSubmit={(ev) => {
              ev.preventDefault()
              setShipping(
                /^[1-9][0-9]{5}$/.test(pin)
                  ? 'Sample estimate for ' + pin + ' · 3–6 working days. Free from ₹1,999.'
                  : 'Enter a six-digit Indian PIN code.',
              )
            }}
          >
            <label htmlFor="pin">
              <Truck />
              Delivery estimate
            </label>
            <div>
              <input
                id="pin"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter PIN code"
                value={pin}
                onChange={(ev) => {
                  setPin(ev.target.value)
                  setShipping('')
                }}
              />
              <button>Check</button>
            </div>
            {shipping && <p role="status">{shipping}</p>}
          </form>
          <details open>
            <summary>Product details</summary>
            <p>{e.copy}</p>
            <p>
              {e.color} · {e.material}
            </p>
          </details>
          <details>
            <summary>Care instructions</summary>
            <p>
              {dress
                ? 'Gentle cold wash with similar colours. Dry in shade. Check the garment label before washing.'
                : 'Keep away from perfume and water. Wipe with a soft dry cloth after wear.'}
            </p>
          </details>
          <details>
            <summary>Delivery &amp; returns</summary>
            <p>
              Preview orders are for testing only. No payment, shipping or returns are processed.{' '}
              <a className="under" href="/help">
                Learn more
              </a>
            </p>
          </details>
        </section>
      </div>
      <CardRow
        title="You may also like"
        products={[
          e.pair,
          ...ids.filter((i) => i !== id && i !== e.pair && isDress(i) === dress),
          ...ids.filter((i) => i !== e.pair && isDress(i) !== dress),
        ].slice(0, 6)}
      />
      {!!history.length && <CardRow title="Recently viewed" products={history} />}
      {zoom && (
        <Modal title={p.name} close={() => setZoom(false)}>
          <div className="zoomPhoto">
            <Photo id={id} view={view} />
          </div>
        </Modal>
      )}
    </div>
  )
}
