'use client'
import { StoreProvider } from './state/session'
import { Listing } from './pages/listing'
import { Quick } from './components/purchase'
import { Product } from './pages/product'
import { Cart } from './pages/cart'
import { Checkout } from './pages/checkout'
import { Account } from './pages/account'
import { Orders } from './pages/orders'
import { Help } from './pages/help'
import { Header, Footer } from './components/navigation'
import { Home } from './pages/home'

export default function Store({
  page,
  id = '',
  query = '',
  stage = '',
}: {
  page: string
  id?: string
  query?: string
  stage?: string
}) {
  const params = new URLSearchParams(query)
  return (
    <StoreProvider product={page === 'product' ? id : undefined}>
      <Header page={page} term={params.get('q') || ''} />
      <main id="main">
        {page === 'home' ? (
          <Home stage={stage} />
        ) : page === 'product' ? (
          <Product id={id} />
        ) : page === 'bag' ? (
          <Cart />
        ) : page === 'checkout' ? (
          <Checkout query={params} />
        ) : page === 'account' ? (
          <Account />
        ) : page === 'orders' ? (
          <Orders id={id} />
        ) : page === 'help' ? (
          <Help />
        ) : (
          <Listing page={page} query={params} />
        )}
      </main>
      <Footer />
      <Quick />
    </StoreProvider>
  )
}
