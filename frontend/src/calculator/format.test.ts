import { expect, test } from 'vitest'
import { formatNumber } from './format.ts'

test.each([
  [0, '0'],
  [-2.5, '-2.5'],
  [0.1 + 0.2, '0.3'],
  [1 / 3, '0.333333333333'],
  [999999999999, '999999999999'],
  [123456789012345, '1.23456789012e+14'],
  [-1e300, '-1e+300'],
  [1.5e-10, '1.5e-10'],
])('shows %d as %s', (value, expected) => {
  expect(formatNumber(value)).toBe(expected)
})
