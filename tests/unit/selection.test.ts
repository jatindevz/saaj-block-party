import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { packSelection, unpackSelection } from '../../src/application/selection'
import { customerSession } from '../../src/infrastructure/auth/guest-session'
import { applyCustomerAction } from '../../src/application/customer'

test('the account handoff carries clothing sizes and earring quantities only', () => {
  const rows = [
    { id: 'kurti', size: 'L', n: 1 },
    { id: 'earring', size: '', n: 1 },
  ]
  const encoded = packSelection(rows.map((row) => ({ ...row, recipient: 'Sample shopper', total: 7 })))
  assert.equal(encoded, 'kurti.L.1~earring..1')
  assert.deepEqual(unpackSelection(encoded), rows)
  for (const invalid of [
    'kurti.X.1',
    'earring..9999',
    'kurti.L.1~kurti.L.1',
    'other.L.1',
    'kurti.L.1.note',
    'kurti.L.-1',
  ]) {
    assert.deepEqual(unpackSelection(invalid), [])
  }
})
test('Vercel guest APIs cannot write to linked customer accounts', async () => {
  const { repo, user } = await customerSession()
  assert.equal(user, null)
  const result = await applyCustomerAction(repo, user, { action: 'wish', id: 'kurti', save: true })
  assert.ok('reason' in result && result.reason === 'signin')
})
