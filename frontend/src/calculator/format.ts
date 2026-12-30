const SIGNIFICANT_DIGITS = 12

/**
 * Rounds a number for the screen. This hides the noise of 64-bit floats, so
 * 0.30000000000000004 is shown as 0.3.
 */
export function formatNumber(value: number): string {
  const rounded = Number(value.toPrecision(SIGNIFICANT_DIGITS))
  // Longer numbers would show zeros in place of the digits that were rounded.
  const isTooLong = Math.abs(rounded) >= 10 ** SIGNIFICANT_DIGITS
  return addSymbols(isTooLong ? rounded.toExponential() : String(rounded))
}

/** Formats a number that is still being typed, so "1234." is kept as "1,234.". */
export function formatEntry(entry: string): string {
  return addSymbols(entry)
}

/** Adds commas to the whole part and uses the real minus sign. */
function addSymbols(number: string): string {
  return number
    .replace(/^-?\d+/, (whole) => whole.replace(/\B(?=(\d{3})+$)/g, ','))
    .replaceAll('-', '−')
}
