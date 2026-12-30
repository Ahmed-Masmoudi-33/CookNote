import type { NavigationProp } from '@react-navigation/native';
import type { RootStack } from '@/navigation/types';
import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { JournalStack } from '@/navigation/types';
import { randomUUID } from 'react-native-quick-crypto';
import AppLayout from '@/components/templates/AppLayout';
import { useIdKey } from '@/store/useAuthStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useScanStore } from '@/store/useScanStore';
import { PhotoField } from '@/components/organisms/PhotoField';
import { Button, Input, Text } from '@/components/atoms';
import { RatingStars, Feedback } from '@/components/molecules';
import { validDate } from '@/utils/validators';
function today() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export default function NewEntry({
  navigation,
}: NativeStackScreenProps<JournalStack, 'NewEntry'>) {
  const user = useIdKey(),
    add = useJournalStore(s => s.add);
  const all = useRecipesStore(s => s.all),
    mine = useRecipesStore(s => s.mine[user]),
    load = useRecipesStore(s => s.load),
    error = useRecipesStore(s => s.error),
    busy = useRecipesStore(s => s.status === 'loading');
  const id = useScanStore(s => s.id),
    select = useScanStore(s => s.select);
  const recipes = [...(mine ?? []), ...all],
    recipe = recipes.find(r => r.id === id);
  const [image, setImage] = useState(''),
    [date, setDate] = useState(today),
    [rating, setRating] = useState(0),
    [comment, setComment] = useState(''),
    [message, setMessage] = useState(''),
    [show, setShow] = useState(false);
  function save() {
    if (!recipe || !image || !rating || !validDate(date))
      return setMessage(
        'Select a recipe, add a photo, enter a valid date and choose a rating.',
      );
    const entry = {
      id: randomUUID(),
      recipeId: recipe.id,
      title: recipe.title,
      image,
      date,
      rating,
      comment: comment.trim(),
    };
    add(user, entry);
    navigation.replace('Entry', { id: entry.id });
  }
  return (
    <AppLayout back title="New entry">
      <Feedback busy={busy} error={error} retry={load} />
      <Button
        soft
        title={recipe?.title ?? 'Choose a recipe'}
        icon="chevron-down"
        onPress={() => setShow(!show)}
      />
      {show &&
        recipes.map(r => (
          <Button
            soft
            key={r.id}
            title={r.title}
            onPress={() => {
              select(r.id);
              setShow(false);
            }}
          />
        ))}
      <Button
        soft
        icon="qr-code-outline"
        title="Scan recipe code"
        onPress={() => {
          setShow(false);
          navigation
            .getParent<NavigationProp<RootStack>>()
            ?.navigate('Scanner');
        }}
      />
      <PhotoField value={image} set={setImage} />
      <Input label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
      <Text kind="label">Your rating</Text>
      <RatingStars rating={rating} set={setRating} />
      <Input
        multiline
        label="Notes"
        placeholder="What would you change next time?"
        value={comment}
        onChangeText={setComment}
      />
      {!!message && <Text kind="error">{message}</Text>}
      <Button title="Save entry" onPress={save} />
    </AppLayout>
  );
}
