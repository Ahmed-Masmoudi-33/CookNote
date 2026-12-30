import { router, useLocalSearchParams } from 'expo-router'
import { useCallback } from 'react'
import type { Category } from '@/types'
import { useRecipesStore } from '@/store/useRecipesStore'
import { useRequest } from '@/hooks/useRequest'
import AppLayout from '@/components/templates/AppLayout'
import { Feedback } from '@/components/molecules'
import { RecipeList } from '@/components/organisms'
export default function CategoryPage() {
  const { category } = useLocalSearchParams<{ category: Category }>()
  const query = useRecipesStore((s) => s.query)
  const req = useRequest(
    useCallback(() => query('', category), [query, category]),
  )
  return (
    <AppLayout back title={category}>
      <Feedback {...req} />
      {req.data && (
        <RecipeList
          items={req.data}
          open={(id) =>
            router.push({ pathname: '/discover/detail', params: { id } })
          }
        />
      )}
    </AppLayout>
  )
}
