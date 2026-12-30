import { isRunningInExpoGo } from 'expo'
import { createJSONStorage, type StateStorage } from 'zustand/middleware'
function nativeStorage(): StateStorage {
  const {
    createMMKV,
  }: typeof import('react-native-mmkv') = require('react-native-mmkv')
  const mmkv = createMMKV({ id: 'cooknote' })
  return {
    getItem: (key) => mmkv.getString(key) ?? null,
    setItem: (key, value) => mmkv.set(key, value),
    removeItem: (key) => mmkv.remove(key),
  }
}
// Defer native imports so Expo Go never loads MMKV.
const adapter: StateStorage = isRunningInExpoGo()
  ? require('@react-native-async-storage/async-storage').default
  : nativeStorage()
export const storage = <T>() => createJSONStorage<T>(() => adapter)
export type ByUser<T> = Record<string, T[]>
export function update<T>(
  rows: ByUser<T>,
  id: string,
  change: (old: T[]) => T[],
): ByUser<T> {
  return { ...rows, [id]: change(rows[id] ?? []) }
}
