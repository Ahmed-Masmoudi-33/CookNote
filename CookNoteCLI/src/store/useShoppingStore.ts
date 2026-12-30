import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { randomUUID } from 'react-native-quick-crypto';
import { storage, update, type ByUser } from './storage';
import type { ShoppingItem, Recipe } from '@/types';
import { scaleQuantity } from '@/utils/scaleQuantity';
type State = { items: ByUser<ShoppingItem> };
type Actions = {
  add: (user: string, recipe: Recipe, count: number) => void;
  toggle: (user: string, id: string) => void;
  clear: (user: string, all: boolean) => void;
};
export const useShoppingStore = create<State & Actions>()(
  persist(
    set => ({
      items: {},
      add: (user, r, count) =>
        set(s => ({
          items: update(s.items, user, old => [
            ...old,
            ...r.ingredients.map(i => ({
              ...i,
              id: randomUUID(),
              recipeId: r.id,
              title: r.title,
              bought: false,
              quantity: scaleQuantity(i.quantity, r.servings, count),
            })),
          ]),
        })),
      toggle: (user, id) =>
        set(s => ({
          items: update(s.items, user, old =>
            old.map(i => (i.id === id ? { ...i, bought: !i.bought } : i)),
          ),
        })),
      clear: (user, all) =>
        set(s => ({
          items: update(s.items, user, old =>
            all ? [] : old.filter(i => !i.bought),
          ),
        })),
    }),
    { name: 'shopping', storage: storage<State>() },
  ),
);
export const usePurchased = (user: string) =>
  useShoppingStore(s => s.items[user]?.filter(i => i.bought).length ?? 0);
