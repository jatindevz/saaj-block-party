import { useState } from 'react'
import { ShoppingBag, Ruler, Check } from 'lucide-react'
import { catalog, sizes, isDress, money, stock } from '../../domain/catalog'
import { useShop } from '../state/session'
import { Modal, Thumb } from './ui'

function Guide({ id }: { id: string }) {
  const [metric, setMetric] = useState(false),
    p = catalog[id]
  const unit = (n: number) => (metric ? Math.round(n * 2.54) : n)
  return (
    <>
      <p>Compare with a kurti laid flat. Double the width across the chest to find its circumference.</p>
      <button className="under" onClick={() => setMetric(!metric)}>
        Show {metric ? 'inches' : 'centimetres'}
      </button>
      <table>
        <thead>
          <tr>
            <th>Size</th>
            <th>Chest ({metric ? 'cm' : 'in'})</th>
            <th>Length ({metric ? 'cm' : 'in'})</th>
            <th>Stock</th>
          </tr>
        </thead>
        <tbody>
          {sizes.map((s, i) => (
            <tr key={s}>
              <td>{s}</td>
              <td>{unit(p.fit![i])}</td>
              <td>{unit(p.length!)}</td>
              <td>{stock(id, s) || 'Sold out'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">Sample garment measurements</p>
    </>
  )
}
export function Buy({ id, quick = false }: { id: string; quick?: boolean }) {
  const { ready, remaining, add, setQuick } = useShop(),
    dress = isDress(id)
  const [size, setSize] = useState(''),
    [error, setError] = useState(''),
    [guide, setGuide] = useState(false),
    [added, setAdded] = useState(false)
  const available = remaining(id, size)
  function buy(direct = false) {
    if (dress && !size) {
      setError('Choose a size first.')
      return
    }
    if (direct) {
      location.assign('/checkout?' + new URLSearchParams({ buy: id, size }))
      return
    }
    if (!add([{ id, size, n: 1 }])) return
    setAdded(true)
    setError('')
  }
  return (
    <>
      {dress && (
        <div className="sizeBlock">
          <div className="between">
            <b>{size ? 'Size ' + size : 'Select size'}</b>
            <button className="under fit" onClick={() => setGuide(true)}>
              <Ruler /> Size guide
            </button>
          </div>
          <div className="sizeChoices">
            {sizes.map((s) => (
              <button
                key={s}
                aria-pressed={s === size}
                disabled={!stock(id, s)}
                onClick={() => {
                  setSize(s)
                  setError('')
                  setAdded(false)
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {added && (
        <p className="success" role="status">
          <Check />
          Added to bag{size ? ' in ' + size : ''}
        </p>
      )}
      {!added && (!dress || size) && available <= 1 && (
        <p className="muted">{available === 1 ? 'Only 1 left' : 'All available stock is in your bag'}</p>
      )}
      <div className="buyline">
        {added || (!available && (!dress || size)) ? (
          <a href="/bag" className="primary">
            <ShoppingBag />
            View bag
          </a>
        ) : (
          <button disabled={!ready} className="primary" onClick={() => buy()}>
            <ShoppingBag />
            Add to bag
          </button>
        )}
        {quick && added ? (
          <button className="outline" onClick={() => setQuick('')}>
            Keep shopping
          </button>
        ) : (
          <button disabled={!ready} className="outline" onClick={() => buy(true)}>
            Buy now
          </button>
        )}
      </div>
      {guide && (
        <Modal title="Size guide" close={() => setGuide(false)}>
          <Guide id={id} />
        </Modal>
      )}
    </>
  )
}
export function Quick() {
  const { quick: id, setQuick } = useShop()
  if (!id) return null
  const p = catalog[id]
  return (
    <Modal title="Quick add" close={() => setQuick('')}>
      <div className="quickProduct">
        <Thumb id={id} />
        <div>
          <h3>{p.name}</h3>
          <p>{p.detail}</p>
          <b>
            {money(p.price)}
            {!isDress(id) && ' per pair'}
          </b>
        </div>
      </div>
      <Buy id={id} quick />
      <a className="under" href={'/product/' + id}>
        View product details
      </a>
    </Modal>
  )
}
