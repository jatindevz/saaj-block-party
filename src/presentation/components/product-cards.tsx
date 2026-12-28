import { useRef } from 'react'
import { Heart, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { catalog, extra, isDress, money } from '../../domain/catalog'
import { useShop } from '../state/session'
import { Flower } from './ui'

export function Wish({ id }: { id: string }) {
  const { saved, toggle, busy, ready } = useShop(),
    on = saved.includes(id)
  return (
    <button
      className="wish"
      disabled={!ready || busy.includes(id)}
      aria-label={(on ? 'Remove from wishlist, ' : 'Save to wishlist, ') + catalog[id].name}
      aria-pressed={on}
      onClick={() => toggle(id)}
    >
      <Heart fill={on ? 'currentColor' : 'none'} />
    </button>
  )
}
export function Photo({ id, view = 'tile' }: { id: string; view?: string }) {
  const dress = isDress(id),
    onModel = dress && view !== 'product',
    e = extra[id]
  const worn = !dress && view === 'worn'
  const x = id === 'jhumka' ? 68.18 : id === 'orbit' ? 34.69 : 32.3
  const y = id === 'earring' ? 46.65 : 48.01
  return (
    <div
      className={'photo ' + (onModel ? 'model ' : worn ? 'worn ' : 'still ') + view + ' pic-' + id}
      style={{ background: e.background }}
    >
      {worn ? (
        <>
          <img alt={catalog[id].name + ' on model'} src={'/assets/photos/ear-' + e.pair + '.webp'} />
          <img
            className="placed"
            alt=""
            src={'/assets/' + id + '.webp'}
            style={{ left: x + '%', top: y + '%' }}
          />
        </>
      ) : (
        <img
          src={'/assets/' + (onModel ? 'photos/' : '') + id + '.webp'}
          alt={catalog[id].name}
          loading={view === 'tile' ? 'lazy' : 'eager'}
        />
      )}
    </div>
  )
}
export function Card({ id }: { id: string }) {
  const { setQuick } = useShop(),
    p = catalog[id]
  return (
    <article className="card">
      <a href={'/product/' + id}>
        <Photo id={id} />
        <div className="cardInfo">
          <h3>{p.name}</h3>
          <strong>{money(p.price)}</strong>
          <span>{p.detail}</span>
        </div>
      </a>
      <Wish id={id} />
      <button className="quick" aria-label={'Quick add ' + p.name} onClick={() => setQuick(id)}>
        <Plus />
        <span>Quick add</span>
      </button>
    </article>
  )
}
export function CardRow({
  title,
  products,
  href,
}: {
  title: string
  products: string[]
  href?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  function move(dir: number) {
    const el = ref.current!
    const px = el.children[1]?.getBoundingClientRect().left - el.children[0].getBoundingClientRect().left
    if (dir > 0 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) el.scrollTo({ left: 0 })
    else if (dir < 0 && el.scrollLeft < 4) el.scrollTo({ left: el.scrollWidth })
    else el.scrollBy({ left: dir * px })
  }
  return (
    <section className="row">
      <div className="rowHeader">
        <h2>{title}</h2>
        <Flower className="flower" />
        <div className="rowActions">
          {href && (
            <a className="under" href={href}>
              View all
            </a>
          )}
          {products.length > 4 && (
            <>
              <button aria-label={'Previous ' + title} onClick={() => move(-1)}>
                <ChevronLeft />
              </button>
              <button aria-label={'Next ' + title} onClick={() => move(1)}>
                <ChevronRight />
              </button>
            </>
          )}
        </div>
      </div>
      <div className="rail" ref={ref}>
        {products.map((id) => (
          <Card key={id} id={id} />
        ))}
      </div>
    </section>
  )
}
