import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RecipesStack } from '@/navigation/types';
import { useState } from 'react';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useIdKey } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import AppLayout from '@/components/templates/AppLayout';
import { Choices, Feedback } from '@/components/molecules';
import { RecipeList } from '@/components/organisms';
import { Button } from '@/components/atoms';
export default function Recipes({
  navigation,
}: NativeStackScreenProps<RecipesStack, 'Collection'>) {
  const user = useIdKey(),
    [tab, set] = useState('Favorites');
  const all = useRecipesStore(s => s.all),
    mine = useRecipesStore(s => s.mine[user]) ?? [];
  const fav = useFavoritesStore(s => s.items[user]) ?? [];
  const error = useRecipesStore(s => s.error),
    load = useRecipesStore(s => s.load),
    busy = useRecipesStore(s => s.status === 'loading');
  const favorites = tab === 'Favorites';
  return (
    <AppLayout title="My recipes">
      <Button
        title="New recipe"
        icon="add"
        onPress={() => navigation.navigate('Form', {})}
      />
      <Choices options={['Favorites', 'Created by me']} value={tab} set={set} />
      {favorites && <Feedback busy={busy} error={error} retry={load} />}
      <RecipeList
        items={
          favorites ? [...mine, ...all].filter(r => fav.includes(r.id)) : mine
        }
        empty={
          favorites
            ? 'Tap the heart on a recipe to save it here.'
            : 'Create your first recipe above.'
        }
        open={id => navigation.navigate('Detail', { id })}
      />
    </AppLayout>
  );
}
