import { Pressable, View, ActivityIndicator } from 'react-native';
import { Button, Icon, Input, Picture, Row, Text } from '@/components/atoms';
import { useTheme } from '@/theme';
import type { Recipe } from '@/types';
export function RecipeCard({
  recipe: r,
  open,
}: {
  recipe: Recipe;
  open: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={open}
      style={{ backgroundColor: t.card, borderRadius: 21, padding: 10 }}
    >
      <Row>
        <View style={{ width: 88 }}>
          <Picture image={r.image} height={88} />
        </View>
        <View style={{ flex: 1, gap: 5 }}>
          <Text kind="label">{r.category}</Text>
          <Text kind="heading">{r.title}</Text>
          <Text kind="muted">
            {r.durationMin} min · {r.difficulty}
          </Text>
        </View>
        <Icon name="chevron-forward" size={18} />
      </Row>
    </Pressable>
  );
}
export function RatingStars({
  rating,
  set,
}: {
  rating: number;
  set?: (n: number) => void;
}) {
  return (
    <Row>
      {[1, 2, 3, 4, 5].map(n => (
        <Pressable
          accessibilityLabel={n + ' stars'}
          key={n}
          disabled={!set}
          onPress={() => set?.(n)}
          style={{ paddingVertical: 7 }}
        >
          <Icon name={rating >= n ? 'star' : 'star-outline'} size={30} />
        </Pressable>
      ))}
    </Row>
  );
}
export function SearchBar({
  value,
  set,
}: {
  value: string;
  set: (s: string) => void;
}) {
  return (
    <Input
      placeholder="Search recipes or ingredients"
      value={value}
      onChangeText={set}
      returnKeyType="search"
    />
  );
}
export function Choices<T extends string>({
  options,
  value,
  set,
}: {
  options: readonly T[];
  value: T;
  set: (v: T) => void;
}) {
  return (
    <Row wrap>
      {options.map(o => (
        <Button key={o} title={o} soft={o !== value} onPress={() => set(o)} />
      ))}
    </Row>
  );
}
export function Feedback({
  busy,
  error,
  retry,
}: {
  busy?: boolean;
  error?: string;
  retry: () => void;
}) {
  const t = useTheme();
  if (busy) return <ActivityIndicator size="large" color={t.accent} />;
  return error ? (
    <View style={{ gap: 10 }}>
      <Text kind="error">{error}</Text>
      <Button title="Retry" soft onPress={retry} />
    </View>
  ) : null;
}
