import { Redirect } from 'expo-router'
import { useIdKey } from '@/store/useAuthStore'
export default function Index() {
  return <Redirect href={useIdKey() ? '/discover' : '/login'} />
}
