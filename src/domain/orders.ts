import { catalog, ids, kurtis, pairs, sizes, stock } from './catalog'

export type Row = { id: string; size: string; n: number }
export type Order = {
  id: string
  created: number
  items: Row[]
  total: number
  delivery: string
  cancelled?: number | null
}
export type Customer = { name: string; orders: Order[]; saved: string[] }
export function validRows(rows: unknown): rows is Row[] {
  if (!Array.isArray(rows) || rows.length > kurtis.length * sizes.length + pairs.length) return false
  const seen = new Set()
  for (const r of rows) {
    if (
      !r ||
      !ids.includes(r.id) ||
      typeof r.size !== 'string' ||
      !Number.isSafeInteger(r.n) ||
      r.n < 1 ||
      r.n > stock(r.id, r.size)
    )
      return false
    const key = r.id + '/' + r.size
    if (seen.has(key)) return false
    seen.add(key)
  }
  return true
}
export function totals(rows: Row[], delivery = 'standard') {
  const subtotal = rows.reduce((sum, r) => sum + r.n * catalog[r.id].price, 0)
  const freight = delivery === 'express' ? 149 : subtotal >= 1999 || !subtotal ? 0 : 79
  return { subtotal, freight, total: subtotal + freight }
}
export function checkout(rows: unknown, delivery: string, key: string): Order | null {
  if (
    !validRows(rows) ||
    !rows.length ||
    !['standard', 'express'].includes(delivery) ||
    typeof key !== 'string' ||
    !/^[a-f0-9-]{36}$/.test(key)
  )
    return null
  return {
    id: key,
    items: rows.map(({ id, n, size }) => ({ id, n, size })),
    created: Date.now(),
    delivery,
    total: totals(rows, delivery).total,
  }
}
