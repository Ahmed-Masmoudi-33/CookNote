import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { JournalStack } from '@/navigation/types';
import { Pressable } from 'react-native';
import AppLayout from '@/components/templates/AppLayout';
import { useIdKey } from '@/store/useAuthStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useScanStore } from '@/store/useScanStore';
import { Button, Picture, Text } from '@/components/atoms';
export default function Journal({
  navigation,
}: NativeStackScreenProps<JournalStack, 'Entries'>) {
  const user = useIdKey(),
    entries = useJournalStore(s => s.items[user]),
    select = useScanStore(s => s.select);
  return (
    <AppLayout title="Cooking journal">
      <Button
        icon="add"
        title="New entry"
        onPress={() => {
          select('');
          navigation.navigate('NewEntry');
        }}
      />
      {!entries?.length && (
        <Text kind="muted">
          Cooked something good? Save a photo and a note for next time.
        </Text>
      )}
      {entries?.map(e => (
        <Pressable
          key={e.id}
          style={{ gap: 7 }}
          onPress={() => navigation.navigate('Entry', { id: e.id })}
        >
          <Picture image={e.image} />
          <Text kind="heading">{e.title}</Text>
          <Text kind="muted">
            {e.date} · {'★'.repeat(e.rating)}
          </Text>
        </Pressable>
      ))}
    </AppLayout>
  );
}
