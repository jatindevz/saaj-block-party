import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { catalog, ids, isDress, stock, extra, matches } from '../../src/domain/catalog'
import { validRows, checkout, totals } from '../../src/domain/orders'

const kurti = { id: 'kurti', size: 'M', n: 1 }
const earrings = { id: 'earring', size: '', n: 1 }

test('every catalog entry has a matching piece of the other kind', () => {
  assert.deepEqual([...ids].sort(), Object.keys(catalog).sort())
  for (const id of ids) {
    const pair = extra[id].pair
    assert.ok(ids.includes(pair))
    assert.notEqual(isDress(id), isDress(pair))
  }
  assert.ok(matches(kurti.id, 'floral kurtis'))
})

test('size and stock are checked by product, including one-size earring pairs', () => {
  assert.equal(stock('flare', 'XXL'), 0)
  assert.ok(validRows([kurti, earrings]))
  for (const invalid of [
    { ...kurti, size: '' },
    { ...kurti, id: 'flare', size: 'XXL' },
    { ...earrings, size: 'M' },
    { ...earrings, n: 0 },
    { ...earrings, n: 1.5 },
    { ...kurti, n: stock(kurti.id, kurti.size) + 1 },
  ])
    assert.equal(validRows([invalid]), false)
  assert.equal(validRows([kurti, kurti]), false)
})

test('standard freight is waived for the complete look', () => {
  assert.deepEqual(totals([kurti]), { subtotal: 1890, freight: 79, total: 1969 })
  assert.deepEqual(totals([kurti, earrings]), { subtotal: 2580, freight: 0, total: 2580 })
  assert.equal(totals([kurti, earrings], 'express').total, 2729)
})

test('checkout refuses empty orders and invalid delivery or order identifiers', () => {
  const id = randomUUID()
  assert.equal(checkout([], 'standard', id), null)
  assert.equal(checkout([kurti], 'unknown', id), null)
  assert.equal(checkout([kurti], 'standard', 'short'), null)
})
