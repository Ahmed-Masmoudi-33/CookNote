import { createMMKV } from 'react-native-mmkv';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';
const mmkv = createMMKV({ id: 'cooknote' });
const adapter: StateStorage = {
  getItem: key => mmkv.getString(key) ?? null,
  setItem: (key, value) => mmkv.set(key, value),
  removeItem: key => mmkv.remove(key),
};

export const storage = <T>() => createJSONStorage<T>(() => adapter);
export type ByUser<T> = Record<string, T[]>;
export function update<T>(
  rows: ByUser<T>,
  id: string,
  change: (old: T[]) => T[],
): ByUser<T> {
  return { ...rows, [id]: change(rows[id] ?? []) };
}
