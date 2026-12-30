import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { storage, update, type ByUser } from './storage';
import type { JournalEntry } from '@/types';
type State = { items: ByUser<JournalEntry> };
type Actions = { add: (user: string, entry: JournalEntry) => void };
export const useJournalStore = create<State & Actions>()(
  persist(
    set => ({
      items: {},
      add: (user, entry) =>
        set(s => ({
          items: update(s.items, user, old => [entry, ...old]),
        })),
    }),
    { name: 'journal', storage: storage<State>() },
  ),
);
export const useAverage = (user: string) =>
  useJournalStore(s => {
    const entries = s.items[user] ?? [];
    return entries.length
      ? (
          entries.reduce((sum, e) => sum + e.rating, 0) / entries.length
        ).toFixed(1)
      : '—';
  });
