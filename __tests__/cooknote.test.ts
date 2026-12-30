import { scaleQuantity } from '@/utils/scaleQuantity'
import { emailValid, validDate, codeId } from '@/utils/validators'
import { isRecipe } from '@/utils/guards'
import { update } from '@/store/storage'
import {
  recipeRepository as repo,
  simulateErrors,
  RecipeNotFoundError,
} from '@/repositories/recipeRepository'
import { categories } from '@/types'
jest.mock('react-native-mmkv', () => ({ createMMKV: () => ({}) }))
test('scales from the original number of servings', () => {
  expect(scaleQuantity(200, 2, 5)).toBe(500)
  expect(scaleQuantity(1, 4, 1)).toBe(0.25)
  expect(() => scaleQuantity(3, 0, 1)).toThrow()
})
test('checks email and calendar dates', () => {
  expect(emailValid('a@b.com')).toBe(true)
  expect(emailValid('not@valid')).toBe(false)
  expect(validDate('2024-02-29')).toBe(true)
  expect(validDate('2025-02-29')).toBe(false)
})
test('only accepts recipe QR codes', () => {
  expect(codeId('cooknote://recipe/r-001')).toBe('r-001')
  expect(codeId('https://recipe/r-001')).toBeUndefined()
})
test('changes only the current account', () => {
  const before = { a: ['first'], b: ['second'] }
  expect(update(before, 'a', (old) => [...old, 'third'])).toEqual({
    a: ['first', 'third'],
    b: ['second'],
  })
  expect(before.a).toEqual(['first'])
})
describe('catalogue', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    simulateErrors(false)
  })
  afterEach(() => {
    jest.useRealTimers()
    simulateErrors(false)
  })
  test('includes five categories and at least twenty valid recipes', async () => {
    const p = repo.getAll()
    await jest.runAllTimersAsync()
    const rows = await p
    expect(rows.length).toBeGreaterThanOrEqual(20)
    expect(new Set(rows.map((r) => r.category))).toEqual(new Set(categories))
    expect(rows.every(isRecipe)).toBe(true)
    expect(isRecipe({ ...rows[0], steps: [] })).toBe(false)
    expect(
      isRecipe({
        ...rows[0],
        ingredients: [{ name: 'Oil', unit: 'ml', quantity: 0 }],
      }),
    ).toBe(false)
  })
  test('searches ingredients and rejects unknown IDs', async () => {
    const search = repo.search('harissa')
    const missing = expect(repo.getById('missing')).rejects.toBeInstanceOf(
      RecipeNotFoundError,
    )
    await jest.runAllTimersAsync()
    expect((await search).some((r) => r.id === 'r-001')).toBe(true)
    await missing
  })
  test('fails every third request and allows retry', async () => {
    simulateErrors(true)
    const results = Promise.allSettled([
      repo.getAll(),
      repo.getRandom(),
      repo.getByCategory('Mains'),
      repo.getByCategory('Mains'),
    ])
    await jest.runAllTimersAsync()
    expect((await results).map((r) => r.status)).toEqual([
      'fulfilled',
      'fulfilled',
      'rejected',
      'fulfilled',
    ])
  })
})
jest.mock('expo', () => ({ isRunningInExpoGo: () => false }))
