import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import {
  applyCustomerAction,
  getCustomer,
  type CustomerRepository,
} from '../../src/application/customer'

const user = { userId: 'test-shopper', displayName: 'Shopper' }
const bag = {
  action: 'preview',
  items: [{ id: 'kurti', size: 'M', n: 1 }],
  delivery: 'standard',
  key: randomUUID(),
  total: 1969,
}
const noDatabase = async (): Promise<never> => {
  throw Error('Unexpected database call')
}
const repo: CustomerRepository = {
  load: noDatabase,
  saveOrder: noDatabase,
  setSaved: noDatabase,
  cancelOrder: noDatabase,
}

test('guest preview never persists the order', async () => {
  assert.equal(await getCustomer(repo, null), null)
  const result = await applyCustomerAction(repo, null, bag)
  assert.ok('order' in result)
  assert.equal(result.order.total, 1969)
  assert.deepEqual(result.order.items, bag.items)
})

test('a stale price or changed session fails before any write', async () => {
  for (const payload of [{ ...bag, signedIn: true, total: 1 }, bag]) {
    const result = await applyCustomerAction(repo, user, payload)
    assert.ok('reason' in result && result.reason === 'conflict')
  }
})

test('the authenticated user owns the order even when an extra owner field is supplied', async () => {
  let owner = ''
  const store: CustomerRepository = {
    ...repo,
    saveOrder: async (id, order) => {
      owner = id
      return order
    },
  }
  const result = await applyCustomerAction(store, user, { ...bag, signedIn: true, owner: 'other' })
  assert.ok('order' in result)
  assert.equal(owner, user.userId)
})

test('wishlist writes require a signed-in customer and a valid item', async () => {
  const payload = { action: 'wish', id: 'palm', save: true }
  const guest = await applyCustomerAction(repo, null, payload)
  assert.ok('reason' in guest && guest.reason === 'signin')
  const invalid = await applyCustomerAction(repo, user, { ...payload, id: 'unknown' })
  assert.ok('reason' in invalid && invalid.reason === 'invalid')
})
