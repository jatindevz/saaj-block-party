import { useRef, useState } from 'react'
import { ReceiptText } from 'lucide-react'
import { money } from '../../domain/catalog'
import { useShop } from '../state/session'
import { Empty } from '../components/ui'
import { totals, validRows } from '../../domain/orders'
import { packSelection, unpackSelection } from '../../application/selection'
import { accountSite, post, signin } from '../../infrastructure/browser/customer-api'
import { Title, Summary, Lines } from '../components/order-summary'

const example = {
  recipient: 'Sample shopper',
  address: '12 Sample Lane',
  city: 'Mumbai',
  region: 'Maharashtra',
  pin: '400001',
}
export function Checkout({ query }: { query: URLSearchParams }) {
  const { bag, ready, name, record, save, issue } = useShop()
  const direct = query.get('buy'),
    size = query.get('size') || ''
  const selection = query.get('selection')
  const rows =
    selection !== null ? unpackSelection(selection) : direct ? [{ id: direct, size, n: 1 }] : bag
  const [address, setAddress] = useState(example),
    [delivery, setDelivery] = useState('standard')
  const [review, setReview] = useState(false),
    [error, setError] = useState(''),
    [pending, setPending] = useState(false)
  const key = useRef(''),
    [locked, setLocked] = useState('')
  if (!ready) return <div className="inner page">Loading checkout…</div>
  if (!validRows(rows) || !rows.length)
    return <Empty title="Nothing to check out" text="Choose a piece and an available size first." />
  const fingerprint = JSON.stringify([rows, delivery])
  async function confirm() {
    if (pending) return
    if (fingerprint !== locked) {
      setError('Your bag changed. Review the items again.')
      setReview(false)
      return
    }
    setPending(true)
    setError('')
    try {
      if (!key.current) key.current = crypto.randomUUID()
      const { order } = await post({
        action: 'preview',
        items: rows,
        delivery,
        key: key.current,
        total: totals(rows, delivery).total,
        signedIn: !!name,
      })
      record(order)
      if (!direct && selection === null) save([])
      location.replace('/orders/' + order.id + '?placed=1')
    } catch (e) {
      setPending(false)
      setError(e instanceof Error ? e.message : 'Unable to place a demo order.')
    }
  }
  return (
    <div className="inner page">
      <Title title="Checkout" />
      <div className="flow">
        <div>
          <div className="deliveryBanner">
            <ReceiptText />
            <span>
              This is a demo. Use the sample address below. No payment or real delivery will take place.
            </span>
          </div>
          <div className="between checkoutTitle">
            <h2>Delivery address</h2>
            {review && (
              <button disabled={pending} className="under" onClick={() => setReview(false)}>
                Edit
              </button>
            )}
          </div>
          {!review ? (
            <form
              className="addressForm"
              id="delivery"
              autoComplete="off"
              onSubmit={(e) => {
                e.preventDefault()
                setLocked(fingerprint)
                setReview(true)
                setError('')
                window.scrollTo(0, 0)
              }}
            >
              {(
                [
                  ['recipient', 'Name'],
                  ['address', 'Street address'],
                  ['city', 'City'],
                  ['region', 'State'],
                  ['pin', 'PIN code'],
                ] as const
              ).map(([field, label]) => (
                <label key={field}>
                  {label}
                  <input
                    required
                    maxLength={field === 'pin' ? 6 : 96}
                    pattern={field === 'pin' ? '[1-9][0-9]{5}' : '.*\\S.*'}
                    value={address[field]}
                    onChange={(e) => setAddress({ ...address, [field]: e.target.value })}
                  />
                </label>
              ))}
              <h2>Delivery option</h2>
              {['standard', 'express'].map((d) => (
                <label className="option" key={d}>
                  <input
                    name="delivery"
                    type="radio"
                    checked={delivery === d}
                    onChange={() => setDelivery(d)}
                  />
                  <span>
                    {d === 'standard' ? 'Standard · 3–6 working days' : 'Express · 1–2 working days'}
                  </span>
                  <b>{totals(rows, d).freight ? money(totals(rows, d).freight) : 'Free'}</b>
                </label>
              ))}
            </form>
          ) : (
            <>
              <p>
                {address.recipient}
                <br />
                {address.address}, {address.city}, {address.region} {address.pin}
              </p>
              <p>
                {delivery === 'express' ? 'Express' : 'Standard'} delivery · Cash on delivery simulation
              </p>
            </>
          )}
          <h2 className="checkoutTitle">{review ? 'Review items' : 'Your items'}</h2>
          <Lines rows={rows} />
        </div>
        <Summary rows={rows} delivery={delivery}>
          {issue && (
            <p role="alert">
              Couldn’t verify your account.{' '}
              <button className="under" onClick={() => location.reload()}>
                Reload
              </button>
            </p>
          )}
          {!name && !review && (
            <p>
              Checking out as a guest.{' '}
              <a
                className="under"
                target="_top"
                href={signin(
                  accountSite ? '/checkout?selection=' + packSelection(rows) : '/checkout?' + query,
                )}
              >
                {accountSite ? 'Continue with these items on Saaj’s account site' : 'Sign in'}
              </a>{' '}
              to keep orders across devices.
            </p>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {review ? (
            <button className="primary" disabled={pending || issue} onClick={confirm}>
              {pending ? 'Placing order…' : 'Place demo order'}
            </button>
          ) : (
            <button className="primary" type="submit" form="delivery" disabled={issue}>
              Review order
            </button>
          )}
          <a className="under" href={direct ? '/product/' + direct : '/bag'}>
            {direct ? 'Back to product' : 'Edit bag'}
          </a>
        </Summary>
      </div>
    </div>
  )
}
