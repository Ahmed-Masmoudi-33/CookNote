import data from '@/assets/data/recipes.json'
import { isRecipe } from '@/utils/guards'
import { photos } from '@/utils/photos'
import type { Category, Recipe } from '@/types'
export class RecipeNotFoundError extends Error {
  constructor() {
    super('No recipe matches this code.')
    this.name = 'RecipeNotFoundError'
  }
}
let simulated = false,
  requests = 0
export function simulateErrors(enabled: boolean) {
  simulated = enabled
  requests = 0
}
export function matches(r: Recipe, text: string) {
  const q = text.trim().toLowerCase()
  return [r.title, ...r.ingredients.map((i) => i.name)].some((s) =>
    s.toLowerCase().includes(q),
  )
}
async function read<T>(select: (items: Recipe[]) => T) {
  const fail = simulated && ++requests % 3 === 0
  await new Promise((resolve) =>
    setTimeout(resolve, 300 + Math.floor(Math.random() * 501)),
  )
  if (fail) throw new Error('Simulated loading error. Please try again.')
  const rows: unknown[] = data
  if (
    !rows.every(isRecipe) ||
    !rows.length ||
    rows.some((r) => !photos[r.image])
  )
    throw new Error('Invalid recipe catalogue.')
  return select(rows)
}
export const recipeRepository = {
  getAll: () => read((rows) => rows),
  getById: (id: string) =>
    read((rows) => {
      const r = rows.find((x) => x.id === id)
      if (!r) throw new RecipeNotFoundError()
      return r
    }),
  getByCategory: (cat: Category) =>
    read((rows) => rows.filter((r) => r.category === cat)),
  search: (text: string) =>
    read((rows) => rows.filter((r) => matches(r, text))),
  getRandom: (exclude?: string) =>
    read((rows) => {
      const options = rows.filter((r) => r.id !== exclude)
      const r = options[Math.floor(Math.random() * options.length)]
      if (!r) throw new RecipeNotFoundError()
      return r
    }),
}
