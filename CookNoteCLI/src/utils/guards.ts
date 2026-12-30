import { categories, difficulties, type Recipe } from '@/types';
import { nonempty, positive } from './validators';
function record(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}
export function isRecipe(v: unknown): v is Recipe {
  return (
    record(v) &&
    nonempty(v.id) &&
    nonempty(v.title) &&
    categories.some(c => c === v.category) &&
    difficulties.some(d => d === v.difficulty) &&
    positive(v.durationMin) &&
    Number.isInteger(v.durationMin) &&
    positive(v.servings) &&
    Number.isInteger(v.servings) &&
    v.servings <= 8 &&
    typeof v.image === 'string' &&
    Array.isArray(v.ingredients) &&
    v.ingredients.length > 0 &&
    v.ingredients.every(
      (i: unknown) =>
        record(i) &&
        nonempty(i.name) &&
        positive(i.quantity) &&
        nonempty(i.unit),
    ) &&
    Array.isArray(v.steps) &&
    v.steps.length > 0 &&
    v.steps.every(nonempty)
  );
}
