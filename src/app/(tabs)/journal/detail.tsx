import { useLocalSearchParams } from 'expo-router'
import AppLayout from '@/components/templates/AppLayout'
import { useIdKey } from '@/store/useAuthStore'
import { useJournalStore } from '@/store/useJournalStore'
import { Picture, Text } from '@/components/atoms'
import { RatingStars } from '@/components/molecules'
export default function Entry() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const user = useIdKey(),
    entry = useJournalStore((s) => s.items[user]?.find((e) => e.id === id))
  return (
    <AppLayout back title={entry?.title ?? 'Entry not found'}>
      {entry && (
        <>
          <Picture image={entry.image} height={300} />
          <Text kind="label">{entry.date}</Text>
          <RatingStars rating={entry.rating} />
          <Text>{entry.comment}</Text>
        </>
      )}
    </AppLayout>
  )
}
