import { ids } from '../domain/catalog'
import { checkout, type Customer, type Order } from '../domain/orders'

type Shopper = { userId: string; displayName: string }

// The owner always comes from the session. Clients never choose a database owner.
export interface CustomerRepository {
  load(owner: string): Promise<Pick<Customer, 'orders' | 'saved'>>
  saveOrder(owner: string, order: Order): Promise<Order>
  setSaved(owner: string, id: string, saved: boolean): Promise<void>
  cancelOrder(owner: string, id: string): Promise<boolean>
}

export async function getCustomer(
  repo: CustomerRepository,
  user: Shopper | null,
): Promise<Customer | null> {
  if (!user) return null
  return { name: user.displayName, ...(await repo.load(user.userId)) }
}

type Result =
  | { ok: true }
  | { order: Order }
  | { error: string; reason: 'invalid' | 'signin' | 'conflict' }

export async function applyCustomerAction(
  repo: CustomerRepository,
  user: Shopper | null,
  payload: unknown,
): Promise<Result> {
  const data = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>
  if (data.action === 'preview') {
    const order =
      typeof data.delivery === 'string' && typeof data.key === 'string'
        ? checkout(data.items, data.delivery, data.key)
        : null
    if (!order || order.total !== data.total)
      return { reason: 'conflict', error: 'Your bag or price changed. Review the bag and try again.' }
    if (!user && !data.signedIn) return { order }
    if (user && data.signedIn === true) return { order: await repo.saveOrder(user.userId, order) }
    return { reason: 'conflict', error: 'Your sign-in changed. Please refresh before continuing.' }
  }
  if (!user) return { reason: 'signin', error: 'Sign in again to save changes.' }
  if (
    data.action === 'wish' &&
    typeof data.id === 'string' &&
    ids.includes(data.id) &&
    typeof data.save === 'boolean'
  ) {
    await repo.setSaved(user.userId, data.id, data.save)
    return { ok: true }
  }
  if (data.action === 'cancel' && typeof data.id === 'string') {
    return (await repo.cancelOrder(user.userId, data.id))
      ? { ok: true }
      : { reason: 'conflict', error: 'Order unavailable. Please refresh.' }
  }
  return { reason: 'invalid', error: 'Unsupported action' }
}
