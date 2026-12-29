import { useEffect, memo } from 'react'
import { catalog, isDress, money } from '../../domain/catalog'
import { useShop } from '../state/session'
import { CardRow } from '../components/product-cards'

const Scene = memo(function Scene({ stage, open }: { stage: string; open: (id: string) => void }) {
  useEffect(() => {
    // Read the same names and prices as Quick add, including the unit for jewellery.
    document.querySelectorAll<HTMLButtonElement>('.campaign .hotspot').forEach((button) => {
      const id = button.dataset.piece!,
        p = catalog[id]
      const label = p.name + ' · ' + money(p.price) + (isDress(id) ? '' : ' per pair')
      button.setAttribute('aria-label', 'Shop ' + label)
      button.setAttribute('aria-haspopup', 'dialog')
      button.dataset.label = label
    })
    if (document.querySelector('script[data-campaign]')) return
    const script = document.createElement('script')
    script.type = 'module'
    script.src = '/main.js?v=motion-on'
    script.dataset.campaign = 'true'
    document.body.appendChild(script)
  }, [])

  return (
    <div
      className="campaign"
      onClick={(event) => {
        const button = (event.target as Element).closest<HTMLButtonElement>('.hotspot')
        if (button && !button.hidden && button.dataset.piece) open(button.dataset.piece)
      }}
      dangerouslySetInnerHTML={{ __html: stage }}
    />
  )
})
export function Home({ stage }: { stage: string }) {
  const { history, setQuick } = useShop()
  return (
    <>
      <Scene stage={stage} open={setQuick} />
      <div className="inner">
        <CardRow
          title="Fresh picks"
          products={[
            'flare',
            'palm',
            'orbit',
            'sorbet',
            'kurti',
            'saffron',
            'midnight',
            'earring',
            'jhumka',
          ]}
          href="/shop"
        />
        <section className="edits">
          <a href="/shop-the-look" className="edit">
            <img src="/assets/kurti.webp" alt="" loading="lazy" />
            <img src="/assets/orbit.webp" alt="" loading="lazy" />
            <h2>Shop the look</h2>
            <p>Try a kurti with different earrings.</p>
            <span className="primary">Style an outfit</span>
          </a>
          <a href="/kurtis" className="edit">
            <img src="/assets/party.webp" alt="" loading="lazy" />
            <h2>All kurtis</h2>
            <p>Explore every cut and print.</p>
            <span className="primary">Shop kurtis</span>
          </a>
        </section>
        <CardRow title="Earring edit" products={['earring', 'jhumka', 'orbit']} href="/earrings" />
        {!!history.length && <CardRow title="Recently viewed" products={history} />}
      </div>
    </>
  )
}
