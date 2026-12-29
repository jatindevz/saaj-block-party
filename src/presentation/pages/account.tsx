import { Heart, ChevronRight, ShoppingBag, Truck, Package, UserRound } from 'lucide-react'
import { useShop } from '../state/session'
import { CardRow } from '../components/product-cards'
import { accountSite, signin } from '../../infrastructure/browser/customer-api'
import { Title } from '../components/order-summary'

export function Account() {
  const { name, ready, saved, orders, history, issue } = useShop()
  return (
    <div className="inner page">
      <Title title="My account" />
      {!ready ? (
        <p>Loading account…</p>
      ) : (
        <>
          <div className="profile">
            <UserRound />
            <div>
              <h2>{name || 'Guest shopper'}</h2>
              <p>
                {issue
                  ? 'Account unavailable. Refresh to try again.'
                  : name
                    ? 'Your wishlist and demo orders follow your account.'
                    : accountSite
                      ? 'Guest items stay in this browser. Sign in on Saaj’s account site to open your synced wishlist and orders.'
                      : 'Your guest wishlist and orders stay in this browser. Sign in for a separate, synced profile.'}
              </p>
            </div>
            <a
              className="primary"
              href={name ? '/signout-with-chatgpt?return_to=%2Faccount' : signin('/account')}
              target="_top"
            >
              {name ? 'Sign out' : 'Sign in with ChatGPT'}
            </a>
          </div>
          <nav className="accountLinks">
            <a href="/orders">
              <Package />
              My orders ({orders.length})<ChevronRight />
            </a>
            <a href="/wishlist">
              <Heart />
              Wishlist ({saved.length})<ChevronRight />
            </a>
            <a href="/bag">
              <ShoppingBag />
              Shopping bag
              <ChevronRight />
            </a>
            <a href="/help">
              <Truck />
              Delivery &amp; help
              <ChevronRight />
            </a>
          </nav>
          {!!history.length && <CardRow title="Recently viewed" products={history} />}
        </>
      )}
    </div>
  )
}
