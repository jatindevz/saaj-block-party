import { useState } from 'react'
import { ChevronRight, CircleCheck } from 'lucide-react'
import { money } from '../../domain/catalog'
import { useShop } from '../state/session'
import { Modal, Thumb, Breadcrumb, Empty } from '../components/ui'
import { accountSite, signin } from '../../infrastructure/browser/customer-api'
import { Title, Summary, Lines } from '../components/order-summary'

function orderRef(id: string) {
  return 'SJ-' + id.slice(0, 8).toUpperCase()
}
export function Orders({ id }: { id: string }) {
  const { orders, name, ready, add, cancel } = useShop()
  const [confirm, setConfirm] = useState(false),
    [pending, setPending] = useState(false),
    [error, setError] = useState('')
  const ord = orders.find((o) => o.id === id)
  if (!ready) return <div className="inner page">Loading orders…</div>
  if (id && !ord)
    return (
      <Empty
        title="Order unavailable"
        text="Check that you are using the same profile or browser."
        link="/orders"
        button="My orders"
      />
    )
  if (!ord)
    return (
      <div className="inner page">
        <Title title="My orders" />
        {!name && (
          <p>
            Guest orders only appear in this browser.{' '}
            <a href={signin('/orders')} target="_top" className="under">
              {accountSite ? 'Sign in on Saaj’s account site' : 'Sign in'}
            </a>{' '}
            for your account orders.
          </p>
        )}
        {orders.length ? (
          <div className="history">
            {orders.map((o) => (
              <a className="orderRow" key={o.id} href={'/orders/' + o.id}>
                <Thumb id={o.items[0].id} />
                <div>
                  <strong>{orderRef(o.id)}</strong>
                  <p>
                    {o.cancelled ? 'Cancelled' : 'Demo confirmed'} ·{' '}
                    {new Date(o.created).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <b>{money(o.total)}</b>
                <ChevronRight />
              </a>
            ))}
          </div>
        ) : (
          <Empty title="No orders yet" text="Your demo orders will appear here." />
        )}
      </div>
    )
  const { created, items, delivery, cancelled, total } = ord
  return (
    <div className="inner page">
      <Breadcrumb page={orderRef(id)} category="Orders" />
      <div className="pageTop">
        <h1>{cancelled ? 'Demo order cancelled' : 'Demo order confirmed'}</h1>
      </div>
      <div className="flow">
        <div>
          <div className="deliveryBanner">
            <CircleCheck />
            {orderRef(id)} · {new Date(created).toLocaleDateString('en-IN')} · {money(total)}
          </div>
          <p>Checkout simulation only. No payment was taken and nothing will ship.</p>
          <Lines rows={items} />
          <div className="wrap">
            <a className="under" href="/orders">
              All orders
            </a>
            {!cancelled && (
              <button className="under" onClick={() => setConfirm(true)}>
                Cancel demo order
              </button>
            )}
          </div>
        </div>
        <Summary rows={items} delivery={delivery}>
          <button
            className="primary"
            onClick={() => {
              if (add(items)) location.assign('/bag')
            }}
          >
            Add again to bag
          </button>
          <a className="under" href="/shop">
            Keep shopping
          </a>
        </Summary>
      </div>
      {confirm && (
        <Modal title="Cancel demo order?" close={() => setConfirm(false)}>
          <p>{orderRef(id)} will remain in your order history as cancelled.</p>
          {error && <p role="alert">{error}</p>}
          <div className="wrap">
            <button className="outline" onClick={() => setConfirm(false)}>
              Keep order
            </button>
            <button
              className="primary"
              disabled={pending}
              onClick={async () => {
                setPending(true)
                try {
                  await cancel(id)
                  setConfirm(false)
                } catch {
                  setError('Unable to cancel. Refresh and try again.')
                } finally {
                  setPending(false)
                }
              }}
            >
              Confirm cancellation
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
