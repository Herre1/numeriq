import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { calculate, CalculationError } from '../api/calculations.ts'
import { Calculator } from './Calculator.tsx'

vi.mock(import('../api/calculations.ts'), async (importOriginal) => ({
  ...(await importOriginal()),
  calculate: vi.fn<typeof calculate>(),
}))

const calculateMock = vi.mocked(calculate)

beforeEach(() => {
  calculateMock.mockReset()
})

function setup() {
  const user = userEvent.setup()
  render(<Calculator />)
  return {
    /** Clicks the buttons with these names, in order. */
    click: async (...names: string[]) => {
      for (const name of names) {
        await user.click(screen.getByRole('button', { name }))
      }
    },
  }
}

function result() {
  return screen.getByRole('status')
}

test('calculates with the on-screen keys', async () => {
  calculateMock.mockResolvedValue(3853.5)
  const { click } = setup()

  await click('1', '2', '8', '4', 'Decimal point', '5')
  expect(result()).toHaveTextContent('1,284.5')

  await click('Multiply', '3', 'Equals')
  expect(calculateMock).toHaveBeenCalledWith('multiplication', [1284.5, 3])
  expect(result()).toHaveTextContent('3,853.5')
  expect(screen.getByText('1,284.5 × 3 =')).toBeInTheDocument()
})

test('chains operations step by step', async () => {
  calculateMock.mockResolvedValueOnce(5).mockResolvedValueOnce(20)
  const { click } = setup()

  await click('2', 'Add', '3', 'Multiply')
  expect(result()).toHaveTextContent('5')
  expect(screen.getByText('5 ×')).toBeInTheDocument()

  await click('4', 'Equals')
  expect(result()).toHaveTextContent('20')
})

test.each([
  ['Add', 'addition'],
  ['Subtract', 'subtraction'],
  ['Multiply', 'multiplication'],
  ['Divide', 'division'],
  ['Power', 'power'],
  ['Percent of', 'percentage'],
])('%s asks for the %s', async (name, operation) => {
  calculateMock.mockResolvedValue(1)
  const { click } = setup()

  await click('8', name, '2', 'Equals')

  expect(calculateMock).toHaveBeenCalledWith(operation, [8, 2])
})

test('takes a square root', async () => {
  calculateMock.mockResolvedValue(3)
  const { click } = setup()

  await click('9', 'Square root')

  expect(calculateMock).toHaveBeenCalledWith('square_root', [9])
  expect(result()).toHaveTextContent('3')
})

test('marks the operation until the second number starts', async () => {
  const { click } = setup()
  const add = screen.getByRole('button', { name: 'Add' })

  await click('2', 'Add')
  expect(add).toHaveAttribute('aria-pressed', 'true')

  await click('3')
  expect(add).not.toHaveAttribute('aria-pressed')
})

test('changes the sign, deletes the last digit and clears', async () => {
  const { click } = setup()

  await click('1', '2', 'Change sign')
  expect(result()).toHaveTextContent('−12')

  await click('Delete last digit')
  expect(result()).toHaveTextContent(/^−1$/)

  await click('Clear')
  expect(result()).toHaveTextContent(/^0$/)
})

test('shows an error and starts again with the next digit', async () => {
  calculateMock.mockRejectedValue(
    new CalculationError(
      'DIVISION_BY_ZERO',
      'Division by zero is not allowed.',
    ),
  )
  const { click } = setup()

  await click('8', 'Divide', '0', 'Equals')
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Division by zero is not allowed.',
  )
  expect(screen.getByText('8 ÷ 0')).toBeInTheDocument()

  await click('7')
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expect(screen.queryByText('8 ÷ 0')).not.toBeInTheDocument()
  expect(result()).toHaveTextContent(/^7$/)
})

test('shows progress only while a slow calculation runs', async () => {
  let answer!: (result: number) => void
  calculateMock.mockReturnValue(
    new Promise((resolve) => {
      answer = resolve
    }),
  )
  const { click } = setup()

  await click('2', 'Add', '3', 'Equals')
  expect(screen.queryByText('Calculating…')).not.toBeInTheDocument()
  expect(await screen.findByText('Calculating…')).toBeInTheDocument()
  expect(screen.getByText('2 + 3')).toBeInTheDocument()

  answer(5)
  expect(await screen.findByText('2 + 3 =')).toBeInTheDocument()
  expect(screen.queryByText('Calculating…')).not.toBeInTheDocument()
})
