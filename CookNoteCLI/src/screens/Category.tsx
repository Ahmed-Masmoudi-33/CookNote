import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { DiscoverStack } from '@/navigation/types';
import { useCallback } from 'react';

import { useRecipesStore } from '@/store/useRecipesStore';
import { useRequest } from '@/hooks/useRequest';
import AppLayout from '@/components/templates/AppLayout';
import { Feedback } from '@/components/molecules';
import { RecipeList } from '@/components/organisms';
export default function CategoryPage({
  navigation,
  route,
}: NativeStackScreenProps<DiscoverStack, 'Category'>) {
  const { category } = route.params;
  const query = useRecipesStore(s => s.query);
  const req = useRequest(
    useCallback(() => query('', category), [query, category]),
  );
  return (
    <AppLayout back title={category}>
      <Feedback {...req} />
      {req.data && (
        <RecipeList
          items={req.data}
          open={id => navigation.navigate('Detail', { id })}
        />
      )}
    </AppLayout>
  );
}
