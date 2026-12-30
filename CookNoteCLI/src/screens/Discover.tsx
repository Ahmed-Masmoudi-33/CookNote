import { useCallback, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { DiscoverStack } from '@/navigation/types';
import { useShallow } from 'zustand/react/shallow';
import { useRecipesStore } from '@/store/useRecipesStore';
import { categories, difficulties, type Difficulty } from '@/types';
import { useRequest } from '@/hooks/useRequest';
import AppLayout from '@/components/templates/AppLayout';
import { Text, Button, Picture, Row } from '@/components/atoms';
import { Choices, Feedback, SearchBar } from '@/components/molecules';
import { RecipeList } from '@/components/organisms';
import { useTheme } from '@/theme';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
function useOpenRecipe() {
  const navigation = useNavigation<NativeStackNavigationProp<DiscoverStack>>();
  return (id: string) => {
    navigation.navigate('Detail', { id });
  };
}
function Results({
  text,
  difficulty,
  max,
}: {
  text: string;
  difficulty: string;
  max: number;
}) {
  const open = useOpenRecipe();
  const query = useRecipesStore(s => s.query);
  const request = useRequest(
    useCallback(() => query(text), [query, text]),
    400,
  );
  const items = request.data?.filter(
    r =>
      (difficulty === 'All' || difficulty === r.difficulty) &&
      (!max || r.durationMin <= max),
  );
  return (
    <>
      <Feedback {...request} />
      {items && <RecipeList items={items} open={open} />}
    </>
  );
}
export default function Discover({
  navigation,
}: NativeStackScreenProps<DiscoverStack, 'Browse'>) {
  const open = useOpenRecipe();
  const t = useTheme();
  const {
    all,
    featured: r,
    status,
    error,
    load,
    shuffle,
  } = useRecipesStore(
    useShallow(state => ({
      all: state.all,
      featured: state.featured,
      status: state.status,
      error: state.error,
      load: state.load,
      shuffle: state.shuffle,
    })),
  );
  const [text, set] = useState(''),
    [filters, show] = useState(false),
    [difficulty, setDifficulty] = useState<Difficulty | 'All'>('All'),
    [limit, setLimit] = useState('Any time');
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState('');
  async function next() {
    setBusy(true);
    setMessage('');
    try {
      await shuffle();
    } catch {
      setMessage('Unable to choose a recipe.');
    } finally {
      setBusy(false);
    }
  }
  const searching =
    !!text.trim() || difficulty !== 'All' || limit !== 'Any time';
  return (
    <AppLayout fixed>
      <FlatList
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        numColumns={2}
        data={searching || !r ? [] : categories}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={{ gap: 12, paddingBottom: 24 }}
        keyExtractor={c => c}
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
                    set('');
                    setLimit('Any time');
                    setDifficulty('All');
                  }}
                />
                <Results
                  text={text}
                  difficulty={difficulty}
                  max={parseInt(limit, 10) || 0}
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
            onPress={() => navigation.navigate('Category', { category: item })}
          >
            <Picture
              image={all.find(recipe => recipe.category === item)?.image ?? ''}
              height={108}
            />
            <Text style={{ fontWeight: '700' }}>{item}</Text>
          </Pressable>
        )}
      />
    </AppLayout>
  );
}
