import { type ReactNode } from 'react'
import { catalog, money } from '../../domain/catalog'
import { Thumb, Breadcrumb } from './ui'
import { totals, type Row } from '../../domain/orders'

export function Title({ title }: { title: string }) {
  return (
    <>
      <Breadcrumb page={title} />
      <div className="pageTop">
        <h1>{title}</h1>
      </div>
    </>
  )
}
export function Summary({
  rows,
  delivery,
  children,
}: {
  rows: Row[]
  delivery?: string
  children?: ReactNode
}) {
  const { subtotal, freight, total } = totals(rows, delivery)
  return (
    <aside className="summary">
      <h2>Order summary</h2>
      <div className="between">
        <span>Subtotal ({rows.reduce((s, r) => s + r.n, 0)})</span>
        <b>{money(subtotal)}</b>
      </div>
      <div className="between">
        <span>{delivery === 'express' ? 'Express delivery' : 'Standard delivery'}</span>
        <b>{freight ? money(freight) : 'Free'}</b>
      </div>
      <div className="between total">
        <b>Total</b>
        <b>{money(total)}</b>
      </div>
      {children}
      <p className="muted">Demo only. No charges or shipments.</p>
    </aside>
  )
}

export function Lines({ rows }: { rows: Row[] }) {
  return (
    <div>
      {rows.map(({ id, size, n }) => (
        <a className="receiptItem" href={'/product/' + id} key={id + size}>
          <Thumb id={id} />
          <span>
            <b>{catalog[id].name}</b>
            <span>
              {size ? 'Size ' + size + ' · ' : ''}Qty {n}
            </span>
          </span>
          <b>{money(n * catalog[id].price)}</b>
        </a>
      ))}
    </div>
  )
}
