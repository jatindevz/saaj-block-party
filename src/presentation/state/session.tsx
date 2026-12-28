'use client'
import { createContext, useContext, useEffect, useState, useRef, type ReactNode } from 'react'
import { ids, stock } from '../../domain/catalog'
import { validRows, type Row, type Order } from '../../domain/orders'
import { fetchCustomer, post } from '../../infrastructure/browser/customer-api'
import { KEY, WISH, HISTORY, ORDERS, read, write } from '../../infrastructure/browser/storage'

function useSession(product?: string) {
  const [bag, setBag] = useState<Row[]>([]),
    [saved, setSaved] = useState<string[]>([]),
    [history, setHistory] = useState<string[]>([])
  const [orders, setOrders] = useState<Order[]>([]),
    [name, setName] = useState(''),
    [ready, setReady] = useState(false)
  const [issue, setIssue] = useState(false),
    [notice, setNotice] = useState(''),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [busy, setBusy] = useState<string[]>([]),
    [quick, setQuick] = useState('')
  function notify(message: string) {
    setNotice(message)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setNotice(''), 3300)
  }
  useEffect(() => {
    let active = true
    function loadBag() {
      const rows = read(KEY)
      if (validRows(rows)) setBag(rows)
      else if (rows.length) notify('Some saved quantities are unavailable. Please review your bag.')
    }
    function loadGuest() {
      setSaved(read(WISH).filter((id) => ids.includes(id)))
      setOrders(
        read(ORDERS).filter(
          (o) =>
            o &&
            typeof o.id === 'string' &&
            validRows(o.items) &&
            Number.isFinite(o.total) &&
            Number.isFinite(o.created),
        ),
      )
    }
    function refresh() {
      loadBag()
      fetchCustomer()
        .then((session) => {
          if (!active) return
          setIssue(false)
          setName(session?.name || '')
          if (session) {
            setSaved(session.saved.filter((id) => ids.includes(id)))
            setOrders(session.orders)
          } else loadGuest()
        })
        .catch(() => {
          if (active) {
            setIssue(true)
            loadGuest()
          }
        })
        .finally(() => {
          if (active) setReady(true)
        })
    }
    const recent = read(HISTORY).filter((id) => ids.includes(id) && id !== product)
    setHistory(recent.slice(0, 6))
    if (product) write(HISTORY, [product, ...recent].slice(0, 8))
    const restored = (e: PageTransitionEvent) => {
      if (e.persisted) refresh()
    }
    const listener = (e: StorageEvent) => {
      if (e.key === KEY) loadBag()
      if (e.key === WISH || e.key === ORDERS) refresh()
    }
    refresh()
    window.addEventListener('pageshow', restored)
    window.addEventListener('storage', listener)
    return () => {
      active = false
      clearTimeout(timer.current)
      window.removeEventListener('pageshow', restored)
      window.removeEventListener('storage', listener)
    }
  }, [product])
  function save(rows: Row[]) {
    if (!validRows(rows)) return false
    if (!write(KEY, rows)) {
      notify('Enable browser storage to use the bag.')
      return false
    }
    setBag(rows)
    return true
  }
  function remaining(id: string, size = '') {
    return stock(id, size) - (bag.find((r) => r.id === id && r.size === size)?.n || 0)
  }
  function add(rows: Row[]) {
    const copy = bag.map((r) => ({ ...r }))
    for (const row of rows) {
      const prev = copy.find((r) => r.id === row.id && r.size === row.size)
      if (prev) prev.n += row.n
      else copy.push({ ...row })
    }
    if (!validRows(copy)) {
      notify('That quantity is unavailable. Check your bag.')
      return false
    }
    return save(copy)
  }
  async function toggle(id: string) {
    if (!ready || busy.includes(id)) return false
    const save = !saved.includes(id)
    const update = (items: string[], include: boolean) =>
      include ? [id, ...items.filter((i) => i !== id)] : items.filter((i) => i !== id)
    setBusy((b) => [...b, id])
    setSaved((s) => update(s, save))
    try {
      if (name) await post({ action: 'wish', id, save })
      else if (!write(WISH, update(saved, save))) throw Error('Enable browser storage to save items.')
      notify(save ? 'Saved to wishlist' : 'Removed from wishlist')
      return true
    } catch {
      setSaved((s) => update(s, !save))
      notify('Could not save your wishlist. Try again.')
      return false
    } finally {
      setBusy((b) => b.filter((i) => i !== id))
    }
  }
  function record(order: Order) {
    const list = [order, ...orders.filter((o) => o.id !== order.id)].slice(0, 100)
    if (!name && !write(ORDERS, list)) throw Error('Enable storage to keep your demo order.')
    setOrders(list)
  }
  async function cancel(id: string) {
    if (name) await post({ action: 'cancel', id })
    const list = orders.map((o) => (o.id === id ? { ...o, cancelled: Date.now() } : o))
    if (!name && !write(ORDERS, list)) throw Error('Could not update this order.')
    setOrders(list)
  }
  return {
    ready,
    issue,
    bag,
    saved,
    name,
    orders,
    history,
    notice,
    notify,
    toggle,
    save,
    remaining,
    add,
    record,
    cancel,
    quick,
    setQuick,
    busy,
  }
}
const Context = createContext<ReturnType<typeof useSession> | null>(null)
export function StoreProvider({ product, children }: { product?: string; children: ReactNode }) {
  const value = useSession(product)
  return (
    <Context.Provider value={value}>
      {children}
      {value.notice && (
        <div role="status" className="toast">
          {value.notice}
          {value.notice === 'Saved to wishlist' && <a href="/wishlist">View</a>}
        </div>
      )}
    </Context.Provider>
  )
}
export function useShop() {
  return useContext(Context)!
}
