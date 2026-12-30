import { useShoppingStore as shopping } from '@/store/useShoppingStore'
import { useRecipesStore as recipes } from '@/store/useRecipesStore'
import { useFavoritesStore as favorites } from '@/store/useFavoritesStore'
import { useJournalStore as journal } from '@/store/useJournalStore'
import type { Recipe } from '@/types'
jest.mock('react-native-mmkv', () => ({
  createMMKV: () => {
    const data = new Map<string, string>()
    return {
      getString: (k: string) => data.get(k),
      set: (k: string, v: string) => data.set(k, v),
      remove: (k: string) => data.delete(k),
    }
  },
}))
jest.mock('expo-crypto', () => ({ randomUUID: () => String(Math.random()) }))
const recipe: Recipe = {
  id: 'personal',
  title: 'Rice',
  image: '',
  servings: 2,
  durationMin: 15,
  category: 'Mains',
  difficulty: 'Easy',
  ingredients: [{ name: 'Rice', quantity: 200, unit: 'g' }],
  steps: ['Boil.'],
}
test('checks, clears and restores per-account shopping lists', async () => {
  const { add, clear, toggle } = shopping.getState()
  add('one', recipe, 4)
  add('two', recipe, 1)
  const item = shopping.getState().items.one?.[0]
  expect(item?.quantity).toBe(400)
  toggle('one', item?.id ?? '')
  expect(shopping.getState().items.one?.[0]?.bought).toBe(true)
  clear('one', false)
  expect(shopping.getState().items.one).toEqual([])
  expect(shopping.getState().items.two?.[0]?.quantity).toBe(100)
  const saved = shopping.getState().items
  saved.two = []
  await shopping.persist.rehydrate()
  expect(shopping.getState().items.two?.[0]?.quantity).toBe(100)
})
test('deleting personal recipes clears favorites but preserves cooking history', () => {
  recipes.getState().save('one', recipe)
  favorites.getState().toggle('one', recipe.id)
  journal.getState().add('one', {
    id: 'note',
    recipeId: recipe.id,
    title: recipe.title,
    image: 'file:///test.jpg',
    date: '2026-12-01',
    rating: 4,
    comment: 'Good',
  })
  recipes.getState().remove('one', recipe.id)
  expect(favorites.getState().items.one).toEqual([])
  expect(recipes.getState().mine.one).toEqual([])
  expect(journal.getState().items.one?.[0]?.title).toEqual('Rice')
  expect(journal.getState().items.two).toBeUndefined()
})
jest.mock('expo', () => ({ isRunningInExpoGo: () => false }))
