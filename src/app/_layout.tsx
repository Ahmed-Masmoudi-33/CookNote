import { Stack } from 'expo-router'
import * as Splash from 'expo-splash-screen'
import { useEffect, useState } from 'react'
import { ThemeProvider } from '@/theme'
import { useAuthStore, useIdKey } from '@/store/useAuthStore'
import { useRecipesStore } from '@/store/useRecipesStore'
import { useFavoritesStore } from '@/store/useFavoritesStore'
import { useShoppingStore } from '@/store/useShoppingStore'
import { useJournalStore } from '@/store/useJournalStore'
import AppLayout from '@/components/templates/AppLayout'
import { Feedback } from '@/components/molecules'
Splash.preventAutoHideAsync().catch(() => {})
const stores = [
  useAuthStore,
  useRecipesStore,
  useFavoritesStore,
  useShoppingStore,
  useJournalStore,
]
export default function Root() {
  const user = useIdKey()
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    let active = true
    function check() {
      if (active && stores.every((s) => s.persist.hasHydrated())) setReady(true)
    }
    const clean = stores.map((s) => s.persist.onFinishHydration(check))
    check()
    Promise.all(
      stores
        .filter((s) => !s.persist.hasHydrated())
        .map((s) => s.persist.rehydrate()),
    )
      .then(() => {
        if (active && !stores.every((s) => s.persist.hasHydrated()))
          setFailed(true)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
      clean.forEach((fn) => fn())
    }
  }, [attempt])
  useEffect(() => {
    if (ready || failed) Splash.hideAsync()
  }, [ready, failed])
  if (!ready)
    return failed ? (
      <AppLayout auth>
        <Feedback
          error="Could not open local data."
          retry={() => {
            setFailed(false)
            retry((x) => x + 1)
          }}
        />
      </AppLayout>
    ) : null
  return (
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Protected guard={!user}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={!!user}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="scanner" options={{ presentation: 'modal' }} />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  )
}
