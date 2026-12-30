import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { storage, update, type ByUser } from './storage'
type State = { items: ByUser<string> }
type Actions = { toggle: (user: string, id: string) => void }
export const useFavoritesStore = create<State & Actions>()(
  persist(
    (set) => ({
      items: {},
      toggle: (user, id) =>
        set((s) => ({
          items: update(s.items, user, (old) =>
            old.includes(id) ? old.filter((x) => x !== id) : [id, ...old],
          ),
        })),
    }),
    { name: 'favorites', storage: storage<State>() },
  ),
)
