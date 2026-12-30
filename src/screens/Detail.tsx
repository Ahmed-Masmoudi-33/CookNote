import { router, useLocalSearchParams } from 'expo-router'
import { useCallback, useState } from 'react'
import { Alert } from 'react-native'
import { useRecipesStore } from '@/store/useRecipesStore'
import { useIdKey } from '@/store/useAuthStore'
import { useFavoritesStore } from '@/store/useFavoritesStore'
import { useShoppingStore } from '@/store/useShoppingStore'
import { useRequest } from '@/hooks/useRequest'
import { scaleQuantity } from '@/utils/scaleQuantity'
import AppLayout from '@/components/templates/AppLayout'
import { Feedback } from '@/components/molecules'
import { Text, Button, Row, Picture, Badge } from '@/components/atoms'
export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const user = useIdKey()
  const mine = useRecipesStore((s) => s.mine[user]?.find((r) => r.id === id))
  const find = useRecipesStore((s) => s.find),
    remove = useRecipesStore((s) => s.remove)
  const req = useRequest(useCallback(() => find(user, id), [find, user, id]))
  const r = mine ?? req.data
  const favorite = useFavoritesStore((s) => s.items[user]?.includes(id)),
    toggle = useFavoritesStore((s) => s.toggle)
  const add = useShoppingStore((s) => s.add)
  const [count, setCount] = useState<number>()
  if (!r)
    return (
      <AppLayout back>
        <Feedback {...req} />
      </AppLayout>
    )
  const servings = count ?? r.servings
  return (
    <AppLayout back>
      <Picture image={r.image} />
      <Row wrap>
        <Badge title={r.category} />
        <Text kind="muted">
          {r.difficulty} · {r.durationMin} min
        </Text>
      </Row>
      <Text kind="title">{r.title}</Text>
      <Button
        soft
        title={favorite ? 'Saved to favorites' : 'Save to favorites'}
        icon={favorite ? 'heart' : 'heart-outline'}
        onPress={() => toggle(user, id)}
      />
      <Row>
        <Button
          title="−"
          soft
          disabled={servings <= 1}
          onPress={() => setCount(servings - 1)}
        />
        <Text>
          {servings} {servings === 1 ? 'serving' : 'servings'}
        </Text>
        <Button
          title="+"
          soft
          disabled={servings >= 8}
          onPress={() => setCount(servings + 1)}
        />
      </Row>
      <Text kind="heading">Ingredients</Text>
      {r.ingredients.map((i, k) => (
        <Text key={k}>
          • {scaleQuantity(i.quantity, r.servings, servings)} {i.unit} {i.name}
        </Text>
      ))}
      <Button
        title="Add to shopping list"
        icon="basket-outline"
        onPress={() => {
          add(user, r, servings)
          Alert.alert('Added to shopping list', r.title)
        }}
      />
      <Text kind="heading">Method</Text>
      {r.steps.map((step, i) => (
        <Text key={i}>
          {i + 1}. {step}
        </Text>
      ))}
      {mine && (
        <>
          <Button
            title="Edit recipe"
            onPress={() =>
              router.push({ pathname: '/recipes/form', params: { id } })
            }
          />
          <Button
            soft
            title="Delete recipe"
            onPress={() =>
              Alert.alert('Delete this recipe?', r.title, [
                { text: 'Cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => {
                    remove(user, id)
                    router.back()
                  },
                },
              ])
            }
          />
        </>
      )}
    </AppLayout>
  )
}
