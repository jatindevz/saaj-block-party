import { useState } from 'react'
import { X, SlidersHorizontal, ChevronDown } from 'lucide-react'
import { catalog, extra, ids, sizes, isDress, matches, stock } from '../../domain/catalog'
import { useShop } from '../state/session'
import { Modal, Breadcrumb, Empty } from '../components/ui'
import { Card } from '../components/product-cards'

const ranges = ['Under ₹1,000', '₹1,000 – ₹1,999', '₹2,000 and up']
function range(id: string) {
  return ranges[Math.min(2, Math.floor(catalog[id].price / 1000))]
}
export function Listing({ page, query }: { page: string; query: URLSearchParams }) {
  const { saved, ready } = useShop()
  const term = query.get('q')?.trim() || '',
    wish = page === 'wishlist'
  const title = wish
    ? 'Wishlist'
    : page === 'kurtis'
      ? 'Kurtis'
      : page === 'earrings'
        ? 'Earrings'
        : term
          ? 'Results for “' + term + '”'
          : 'Shop all'
  const base = (wish ? saved : ids).filter(
    (id) =>
      (page === 'kurtis' ? isDress(id) : page === 'earrings' ? !isDress(id) : true) && matches(id, term),
  )
  const [open, setOpen] = useState(false),
    [filters, setFilters] = useState<string[]>(query.getAll('filter').flatMap((f) => f.split('|')))
  const [sort, setSort] = useState(query.get('sort') || 'featured')
  const groups: Record<string, string[]> = {
    Category: [...new Set(base.map((id) => (isDress(id) ? 'Kurtis' : 'Earrings')))],
    Size: sizes,
    Price: ranges,
    Colour: [...new Set(base.map((id) => extra[id].color))],
    Occasion: [...new Set(base.map((id) => extra[id].occasion))],
  }
  if (groups.Category.length === 1) delete groups.Category
  if (!base.some(isDress)) delete groups.Size
  function sync(next: string[], order: string) {
    setFilters(next)
    setSort(order)
    const url = new URL(location.href)
    if (next.length) url.searchParams.set('filter', next.join('|'))
    else url.searchParams.delete('filter')
    if (order === 'featured') url.searchParams.delete('sort')
    else url.searchParams.set('sort', order)
    history.replaceState(null, '', url)
  }
  const pick = (v: string) =>
    sync(filters.includes(v) ? filters.filter((s) => s !== v) : [...filters, v], sort)
  const shown = base.filter((id) =>
    Object.entries(groups).every(([key, values]) => {
      const selected = values.filter((v) => filters.includes(v))
      if (!selected.length) return true
      if (key === 'Size') return isDress(id) && selected.some((s) => stock(id, s) > 0)
      return selected.includes(
        key === 'Category'
          ? isDress(id)
            ? 'Kurtis'
            : 'Earrings'
          : key === 'Price'
            ? range(id)
            : key === 'Colour'
              ? extra[id].color
              : extra[id].occasion,
      )
    }),
  )
  if (sort === 'low' || sort === 'high')
    shown.sort((a, b) => (catalog[a].price - catalog[b].price) * (sort === 'low' ? 1 : -1))
  if (sort === 'name') shown.sort((a, b) => catalog[a].name.localeCompare(catalog[b].name))
  const controls = (
    <div className="filters">
      {Object.entries(groups).map(([key, opts]) => (
        <fieldset key={key}>
          <legend>{key}</legend>
          <div className="wrap">
            {opts.map((v) => (
              <button
                className="chip"
                key={v}
                onClick={() => pick(v)}
                aria-pressed={filters.includes(v)}
              >
                {v}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="between">
        <button className="under" onClick={() => sync([], sort)}>
          Clear all
        </button>
        <button className="primary" onClick={() => setOpen(false)}>
          Show {shown.length} {shown.length === 1 ? 'item' : 'items'}
        </button>
      </div>
    </div>
  )
  return (
    <div className="inner page">
      <Breadcrumb page={title} />
      <div className="pageTop">
        <h1>{title}</h1>
        <span className="muted" aria-live="polite">
          {shown.length} {shown.length === 1 ? 'piece' : 'pieces'}
        </span>
        {!!base.length && (
          <div className="listTools">
            <button className="outline" onClick={() => setOpen(true)}>
              <SlidersHorizontal />
              Filters{filters.length ? ' (' + filters.length + ')' : ''}
            </button>
            <label className="sort">
              <select
                aria-label="Sort products"
                value={sort}
                onChange={(e) => sync(filters, e.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="low">Price, low to high</option>
                <option value="high">Price, high to low</option>
                <option value="name">Name, A to Z</option>
              </select>
              <ChevronDown />
            </label>
          </div>
        )}
      </div>
      {!!filters.length && (
        <div className="wrap applied">
          {filters.map((v) => (
            <button className="chip" key={v} onClick={() => pick(v)}>
              {v}
              <X />
            </button>
          ))}
          <button className="under" onClick={() => sync([], sort)}>
            Clear all
          </button>
        </div>
      )}
      {wish && !ready ? (
        <p>Loading wishlist…</p>
      ) : shown.length ? (
        <div className="grid">
          {shown.map((id) => (
            <Card id={id} key={id} />
          ))}
        </div>
      ) : wish && !base.length ? (
        <Empty title="Save your favourites" text="Tap a heart to keep a piece here." />
      ) : (
        <Empty title="No pieces found" text="Try a different search or clear your filters." />
      )}
      {open && (
        <Modal title="Filters" close={() => setOpen(false)}>
          {controls}
        </Modal>
      )}
    </div>
  )
}
