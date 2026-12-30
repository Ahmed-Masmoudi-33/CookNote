import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as Crypto from 'expo-crypto'
import { pbkdf2Async } from '@noble/hashes/pbkdf2.js'
import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex } from '@noble/hashes/utils.js'
import type { User, Status } from '@/types'
import { storage } from './storage'
import { simulateErrors } from '@/repositories/recipeRepository'
type Data = { users: User[]; session: string; themes: Record<string, boolean> }
type State = Data & { status: Status; error: string; simulate: boolean }
type Actions = {
  authenticate: (
    email: string,
    password: string,
    name?: string,
  ) => Promise<void>
  logout: () => void
  dark: (on: boolean) => void
  toggleErrors: (on: boolean) => void
  reset: () => void
}
async function derive(password: string, salt: string) {
  const digest = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password,
  )
  return bytesToHex(
    await pbkdf2Async(sha256, digest, salt, { c: 100000, dkLen: 32 }),
  )
}
export const useAuthStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      users: [],
      session: '',
      themes: {},
      status: 'idle',
      error: '',
      simulate: false,
      reset: () => set({ status: 'idle', error: '' }),
      async authenticate(input, password, name) {
        if (get().status === 'loading') return
        set({ status: 'loading', error: '' })
        try {
          const email = input.trim().toLowerCase(),
            user = get().users.find((u) => u.email === email)
          if (name !== undefined) {
            if (user)
              return void set({
                status: 'error',
                error: 'Email already registered.',
              })
            const salt = Crypto.randomUUID(),
              hash = await derive(password, salt),
              id = Crypto.randomUUID()
            set((s) => ({
              users: [...s.users, { id, name: name.trim(), email, salt, hash }],
              session: id,
              status: 'success',
            }))
          } else {
            if (!user || (await derive(password, user.salt)) !== user.hash)
              return void set({
                status: 'error',
                error: 'Incorrect email or password.',
              })
            set({ session: user.id, status: 'success' })
          }
        } catch {
          set({
            status: 'error',
            error: 'Unable to access your account. Try again.',
          })
        }
      },
      logout() {
        get().toggleErrors(false)
        set({ session: '', status: 'idle', error: '' })
      },
      dark: (on) => set((s) => ({ themes: { ...s.themes, [s.session]: on } })),
      toggleErrors(on) {
        simulateErrors(on)
        set({ simulate: on })
      },
    }),
    {
      name: 'auth',
      storage: storage<Data>(),
      partialize: ({ users, session, themes }) => ({ users, session, themes }),
    },
  ),
)
export const useIdKey = () => useAuthStore((s) => s.session)
