import { describe, test, expect } from 'vitest'
import { freeBatches } from '../../../worker/src/index.ts'

describe('worker free-model selection', () => {
  const batches = [['a:free', 'gone:free'], ['b:free', 'c:free']]

  test('drops models the catalogue no longer lists', () => {
    expect(freeBatches(batches, ['a:free', 'c:free'])).toEqual([['a:free'], ['c:free']])
  })

  test('falls back to listed chat models when every configured one is gone', () => {
    expect(freeBatches(batches, ['x-guard:free', 'y:free', 'z:free'])).toEqual([['y:free', 'z:free']])
  })

  test('keeps the configured lists when the catalogue is unreachable', () => {
    expect(freeBatches(batches, null)).toEqual(batches)
  })
})
