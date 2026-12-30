import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { storage, update, type ByUser } from './storage';
import { useFavoritesStore } from './useFavoritesStore';
import { recipeRepository as repo } from '@/repositories/recipeRepository';
import type { Category, Recipe, Status } from '@/types';
type Data = { mine: ByUser<Recipe> };
type State = Data & {
  all: Recipe[];
  featured?: Recipe;
  status: Status;
  error: string;
};
type Actions = {
  load: () => Promise<void>;
  shuffle: () => Promise<Recipe>;
  find: (user: string, id: string) => Promise<Recipe>;
  query: (text: string, category?: Category) => Promise<Recipe[]>;
  save: (user: string, r: Recipe) => void;
  remove: (user: string, id: string) => void;
};
export const useRecipesStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      mine: {},
      all: [],
      status: 'idle',
      error: '',
      async load() {
        if (get().status === 'loading') return;
        set({ status: 'loading', error: '' });
        try {
          const [all, featured] = await Promise.all([
            repo.getAll(),
            repo.getRandom(),
          ]);
          set({ all, featured, status: 'success' });
        } catch (e) {
          set({
            status: 'error',
            error: e instanceof Error ? e.message : 'Cannot load recipes.',
          });
        }
      },
      async shuffle() {
        const featured = await repo.getRandom(get().featured?.id);
        set({ featured });
        return featured;
      },
      async find(user, id) {
        return get().mine[user]?.find(x => x.id === id) ?? repo.getById(id);
      },
      query: (text, category) =>
        category ? repo.getByCategory(category) : repo.search(text),
      save: (user, r) =>
        set(s => ({
          mine: update(s.mine, user, old => [
            r,
            ...old.filter(x => x.id !== r.id),
          ]),
        })),
      remove(user, id) {
        const fav = useFavoritesStore.getState();
        if (fav.items[user]?.includes(id)) fav.toggle(user, id);
        set(s => ({
          mine: update(s.mine, user, old => old.filter(x => x.id !== id)),
        }));
      },
    }),
    {
      name: 'recipes',
      storage: storage<Data>(),
      partialize: s => ({ mine: s.mine }),
    },
  ),
);
