import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { calculate } from './calculations.ts'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('calculate', () => {
  test('sends the calculation and returns the result', async () => {
    fetchMock.mockResolvedValue(
      Response.json({ operation: 'division', operands: [10, 4], result: 2.5 }),
    )

    await expect(calculate('division', [10, 4])).resolves.toBe(2.5)

    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/v1/calculations')
    expect(options?.method).toBe('POST')
    expect(JSON.parse(String(options?.body))).toEqual({
      operation: 'division',
      operands: [10, 4],
    })
  })

  test('accepts zero as a result', async () => {
    fetchMock.mockResolvedValue(Response.json({ result: 0 }))

    await expect(calculate('subtraction', [5, 5])).resolves.toBe(0)
  })

  test('throws the error sent by the API', async () => {
    fetchMock.mockResolvedValue(
      Response.json(
        {
          error: {
            code: 'DIVISION_BY_ZERO',
            message: 'Division by zero is not allowed.',
          },
        },
        { status: 422 },
      ),
    )

    await expect(calculate('division', [10, 0])).rejects.toMatchObject({
      name: 'CalculationError',
      code: 'DIVISION_BY_ZERO',
      message: 'Division by zero is not allowed.',
    })
  })

  test('reports the service as unavailable when the request fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(calculate('addition', [1, 2])).rejects.toMatchObject({
      code: 'SERVICE_UNAVAILABLE',
    })
  })

  test.each([
    ['an empty body', new Response('', { status: 502 })],
    ['a page', new Response('<!doctype html>', { status: 200 })],
    ['JSON with another shape', Response.json({ result: '3' })],
    ['an error without details', Response.json({ error: 'failed' })],
  ])('reports the service as unavailable on %s', async (_, response) => {
    fetchMock.mockResolvedValue(response)

    await expect(calculate('addition', [1, 2])).rejects.toMatchObject({
      code: 'SERVICE_UNAVAILABLE',
    })
  })
})
