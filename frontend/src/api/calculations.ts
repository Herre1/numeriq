export type Operation =
  | 'addition'
  | 'subtraction'
  | 'multiplication'
  | 'division'
  | 'power'
  | 'percentage'
  | 'square_root'

const TIMEOUT_MS = 10_000

/** A failed calculation, with a message that can be shown to the user. */
export class CalculationError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'CalculationError'
    this.code = code
  }
}

/** Asks the API for a result. Every failure is a CalculationError. */
export async function calculate(
  operation: Operation,
  operands: number[],
): Promise<number> {
  let body: unknown
  try {
    const response = await fetch('/api/v1/calculations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operation, operands }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    body = await response.json()
  } catch {
    // The service is down, too slow, or something else answered for it.
    throw serviceUnavailable()
  }

  if (isSuccess(body)) return body.result
  if (isFailure(body)) {
    throw new CalculationError(body.error.code, body.error.message)
  }
  throw serviceUnavailable()
}

function serviceUnavailable() {
  return new CalculationError(
    'SERVICE_UNAVAILABLE',
    'The calculator is not available right now. Please try again.',
  )
}

// TypeScript types do not exist at runtime, so the response has to be checked.
function isSuccess(body: unknown): body is { result: number } {
  return isObject(body) && typeof body.result === 'number'
}

function isFailure(
  body: unknown,
): body is { error: { code: string; message: string } } {
  return (
    isObject(body) &&
    isObject(body.error) &&
    typeof body.error.code === 'string' &&
    typeof body.error.message === 'string'
  )
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
