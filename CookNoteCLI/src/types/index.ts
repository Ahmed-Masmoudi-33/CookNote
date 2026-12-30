export const categories = [
  'Breakfast',
  'Starters',
  'Mains',
  'Snacks',
  'Desserts',
] as const;
export const difficulties = ['Easy', 'Medium', 'Advanced'] as const;
export type Category = (typeof categories)[number];
export type Difficulty = (typeof difficulties)[number];
export type Ingredient = { name: string; quantity: number; unit: string };
export type Recipe = {
  id: string;
  title: string;
  category: Category;
  difficulty: Difficulty;
  durationMin: number;
  servings: number;
  image: string;
  ingredients: Ingredient[];
  steps: string[];
};
export type RecipeDraft = Omit<Recipe, 'id'>;
export type User = {
  id: string;
  name: string;
  email: string;
  salt: string;
  hash: string;
};
export type ShoppingItem = Ingredient & {
  id: string;
  recipeId: string;
  title: string;
  bought: boolean;
};
export type JournalEntry = {
  id: string;
  recipeId: string;
  title: string;
  image: string;
  date: string;
  rating: number;
  comment: string;
};
export type Status = 'idle' | 'loading' | 'success' | 'error';
