import { expect, test } from 'vitest'
import { formatEntry, formatNumber } from './format.ts'

test.each([
  [0, '0'],
  [-2.5, '−2.5'],
  [0.1 + 0.2, '0.3'],
  [1284.5, '1,284.5'],
  [-1234567.1234, '−1,234,567.1234'],
  [1 / 3, '0.333333333333'],
  [999999999999, '999,999,999,999'],
  [123456789012345, '1.23456789012e+14'],
  [-1e300, '−1e+300'],
  [1.5e-10, '1.5e−10'],
])('shows %d as %s', (value, expected) => {
  expect(formatNumber(value)).toBe(expected)
})

test.each([
  ['0', '0'],
  ['123', '123'],
  ['1234', '1,234'],
  ['1234.', '1,234.'],
  ['1234.50', '1,234.50'],
  ['0.123456', '0.123456'],
  ['-1234567', '−1,234,567'],
])('shows %s as %s while typing', (entry, expected) => {
  expect(formatEntry(entry)).toBe(expected)
})
