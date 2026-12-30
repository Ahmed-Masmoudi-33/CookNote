import { useCallback, useState } from 'react'
import { FlatList, Pressable, View } from 'react-native'
import { router } from 'expo-router'
import { useShallow } from 'zustand/react/shallow'
import { useRecipesStore } from '@/store/useRecipesStore'
import { categories, difficulties, type Difficulty } from '@/types'
import { useRequest } from '@/hooks/useRequest'
import AppLayout from '@/components/templates/AppLayout'
import { Text, Button, Picture, Row } from '@/components/atoms'
import { Choices, Feedback, SearchBar } from '@/components/molecules'
import { RecipeList } from '@/components/organisms'
import { useTheme } from '@/theme'
function open(id: string) {
  router.push({ pathname: '/discover/detail', params: { id } })
}
function Results({
  text,
  difficulty,
  max,
}: {
  text: string
  difficulty: string
  max: number
}) {
  const query = useRecipesStore((s) => s.query)
  const request = useRequest(
    useCallback(() => query(text), [query, text]),
    400,
  )
  const items = request.data?.filter(
    (r) =>
      (difficulty === 'All' || difficulty === r.difficulty) &&
      (!max || r.durationMin <= max),
  )
  return (
    <>
      <Feedback {...request} />
      {items && <RecipeList items={items} open={open} />}
    </>
  )
}
export default function Discover() {
  const t = useTheme()
  const {
    all,
    featured: r,
    status,
    error,
    load,
    shuffle,
  } = useRecipesStore(
    useShallow(({ all, featured, status, error, load, shuffle }) => ({
      all,
      featured,
      status,
      error,
      load,
      shuffle,
    })),
  )
  const [text, set] = useState(''),
    [filters, show] = useState(false),
    [difficulty, setDifficulty] = useState<Difficulty | 'All'>('All'),
    [limit, setLimit] = useState('Any time')
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState('')
  async function next() {
    setBusy(true)
    setMessage('')
    try {
      await shuffle()
    } catch {
      setMessage('Unable to choose a recipe.')
    } finally {
      setBusy(false)
    }
  }
  const searching =
    !!text.trim() || difficulty !== 'All' || limit !== 'Any time'
  return (
    <AppLayout fixed>
      <FlatList
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        numColumns={2}
        data={searching || !r ? [] : categories}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={{ gap: 12, paddingBottom: 24 }}
        keyExtractor={(c) => c}
        ListHeaderComponent={
          <View style={{ gap: 14 }}>
            <Text kind="title">What’s cooking?</Text>
            <Row>
              <View style={{ flex: 1 }}>
                <SearchBar value={text} set={set} />
              </View>
              <Button
                title="Filters"
                soft={!filters}
                onPress={() => show(!filters)}
              />
            </Row>
            {filters && (
              <>
                <Text kind="label">Difficulty</Text>
                <Choices
                  options={['All', ...difficulties] as const}
                  value={difficulty}
                  set={setDifficulty}
                />
                <Text kind="label">Maximum time</Text>
                <Choices
                  options={['Any time', '15 min', '30 min', '45 min']}
                  value={limit}
                  set={setLimit}
                />
              </>
            )}
            {searching ? (
              <>
                <Button
                  title="Clear search & filters"
                  soft
                  onPress={() => {
                    set('')
                    setLimit('Any time')
                    setDifficulty('All')
                  }}
                />
                <Results
                  text={text}
                  difficulty={difficulty}
                  max={parseInt(limit) || 0}
                />
              </>
            ) : (
              <>
                <Feedback
                  busy={status === 'loading'}
                  error={error}
                  retry={load}
                />
                {r && (
                  <>
                    <Row>
                      <View style={{ flex: 1 }}>
                        <Text kind="label">Recipe of the day</Text>
                      </View>
                      <Button
                        soft
                        icon="shuffle"
                        title="Shuffle"
                        disabled={busy}
                        onPress={next}
                      />
                    </Row>
                    <Feedback error={message} retry={next} />
                    <Pressable
                      onPress={() => open(r.id)}
                      style={{ backgroundColor: t.card, borderRadius: 22 }}
                    >
                      <Picture image={r.image} height={195} />
                      <View style={{ padding: 15, gap: 4 }}>
                        <Text kind="heading">{r.title}</Text>
                        <Text kind="muted">
                          {r.durationMin} min · {r.difficulty} · Serves{' '}
                          {r.servings}
                        </Text>
                      </View>
                    </Pressable>
                    <Text kind="heading">Browse categories</Text>
                  </>
                )}
              </>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={{ width: '48%', gap: 6 }}
            onPress={() =>
              router.push({
                pathname: '/discover/category',
                params: { category: item },
              })
            }
          >
            <Picture
              image={all.find((r) => r.category === item)?.image ?? ''}
              height={108}
            />
            <Text style={{ fontWeight: '700' }}>{item}</Text>
          </Pressable>
        )}
      />
    </AppLayout>
  )
}
