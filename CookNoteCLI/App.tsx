import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { hide } from 'react-native-bootsplash';
import RootNavigator from '@/navigation/RootNavigator';
import { ThemeProvider } from '@/theme';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { useJournalStore } from '@/store/useJournalStore';
import AppLayout from '@/components/templates/AppLayout';
import { Feedback } from '@/components/molecules';

const stores = [
  useAuthStore,
  useRecipesStore,
  useFavoritesStore,
  useShoppingStore,
  useJournalStore,
];
const hydrated = () => stores.every(store => store.persist.hasHydrated());

export default function App() {
  const [ready, setReady] = useState(hydrated);
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (ready) return;
    let active = true;
    function finish() {
      if (active && hydrated()) setReady(true);
    }
    const clean = stores.map(store => store.persist.onFinishHydration(finish));
    Promise.all(
      stores
        .filter(store => !store.persist.hasHydrated())
        .map(store => store.persist.rehydrate()),
    )
      .then(() => {
        if (active) {
          setReady(hydrated());
          setFailed(!hydrated());
        }
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
      clean.forEach(fn => fn());
    };
  }, [ready, attempt]);
  useEffect(() => {
    if (ready || failed) hide({ fade: true });
  }, [ready, failed]);
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        {ready ? (
          <RootNavigator />
        ) : failed ? (
          <AppLayout auth>
            <Feedback
              error="Could not open local data."
              retry={() => {
                setFailed(false);
                retry(n => n + 1);
              }}
            />
          </AppLayout>
        ) : null}
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
