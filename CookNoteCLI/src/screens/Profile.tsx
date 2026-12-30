import { Switch, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { useAuthStore, useIdKey } from '@/store/useAuthStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore, useAverage } from '@/store/useJournalStore';
import { useTheme } from '@/theme';
import AppLayout from '@/components/templates/AppLayout';
import { Button, Text, Row } from '@/components/atoms';
export default function Profile() {
  const id = useIdKey(),
    t = useTheme();
  const { account, dark, logout, simulate, toggleErrors } = useAuthStore(
    useShallow(s => ({
      account: s.users.find(u => u.id === id),
      dark: s.dark,
      logout: s.logout,
      simulate: s.simulate,
      toggleErrors: s.toggleErrors,
    })),
  );
  const favorites = useFavoritesStore(s => s.items[id]?.length ?? 0),
    created = useRecipesStore(s => s.mine[id]?.length ?? 0),
    cooked = useJournalStore(s => s.items[id]?.length ?? 0),
    avg = useAverage(id);
  return (
    <AppLayout back title={account?.name}>
      <Text kind="muted">{account?.email}</Text>
      <Text kind="label">My kitchen</Text>
      <View
        style={{
          backgroundColor: t.card,
          padding: 18,
          borderRadius: 20,
          gap: 15,
        }}
      >
        {Object.entries({
          Favorites: favorites,
          'Recipes created': created,
          'Dishes cooked': cooked,
          'Average rating': avg,
        }).map(([key, value]) => (
          <Row key={key}>
            <Text style={{ flex: 1 }}>{key}</Text>
            <Text kind="heading">{value}</Text>
          </Row>
        ))}
      </View>
      <Row>
        <Text style={{ flex: 1 }}>Dark theme</Text>
        <Switch value={t.dark} onValueChange={dark} />
      </Row>
      <Row>
        <Text style={{ flex: 1 }}>Simulate errors</Text>
        <Switch value={simulate} onValueChange={toggleErrors} />
      </Row>
      <Text kind="muted">
        When enabled, every third catalogue request fails so you can test Retry.
      </Text>
      <Button title="Sign out" onPress={logout} />
    </AppLayout>
  );
}
