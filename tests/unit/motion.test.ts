import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { motionPaused } from '../../public/motion.js'

test('both 3D views start in motion and honour an explicit pause', () => {
  assert.equal(
    motionPaused('', () => null),
    false,
  )
  assert.equal(
    motionPaused('', () => 'on'),
    false,
  )
  assert.equal(
    motionPaused('', () => 'off'),
    true,
  )
  assert.equal(
    motionPaused('?motion=on', () => 'off'),
    false,
  )
  assert.equal(
    motionPaused('?motion=off', () => null),
    true,
  )
  assert.equal(
    motionPaused('?motion=other', () => 'off'),
    true,
  )
  assert.equal(
    motionPaused('', () => {
      throw new Error('Storage blocked')
    }),
    false,
  )
})
