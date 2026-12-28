import { Title } from '../components/order-summary'

export function Help() {
  return (
    <div className="inner page helpPage">
      <Title title="How can we help?" />
      <section id="sizes">
        <h2>Choosing a size</h2>
        <p>
          On a kurti page, select Size guide. Lay a kurti you love flat, measure across the chest and
          double that width. Compare the result with the garment measurements in the chart. A crossed-out
          size has no sample stock.
        </p>
      </section>
      <section id="delivery">
        <h2>Delivery &amp; payment</h2>
        <p>
          This preview simulates Indian delivery. Standard delivery costs ₹79 below ₹1,999. Orders of
          ₹1,999 or more qualify for free standard delivery. Express delivery is ₹149. Neither option
          creates a real shipment or charge.
        </p>
      </section>
      <section id="returns">
        <h2>Orders &amp; returns</h2>
        <p>
          Open <a href="/orders">My orders</a>, choose the order and select Cancel demo order. Physical
          returns and refunds will become relevant once real sales are enabled.
        </p>
      </section>
      <section id="privacy">
        <h2>Data &amp; privacy</h2>
        <p>
          Guest orders, favourites, browsing history and your bag stay in this browser. Signing in keeps
          a separate wishlist and demo order history linked to your account. Your bag and recently viewed
          pieces remain on the device. Use the sample address at checkout. Address details are never sent
          to the order service.
        </p>
      </section>
      <a className="primary" href="/shop">
        Continue shopping
      </a>
    </div>
  )
}
