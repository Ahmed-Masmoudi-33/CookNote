import { router } from 'expo-router'
import { CameraView } from '@/components/organisms/CameraView'
import AppLayout from '@/components/templates/AppLayout'
import { useScanStore } from '@/store/useScanStore'
import { useIdKey } from '@/store/useAuthStore'
import { useRecipesStore } from '@/store/useRecipesStore'
import { codeId } from '@/utils/validators'
export default function Scan() {
  const select = useScanStore((s) => s.select),
    user = useIdKey(),
    find = useRecipesStore((s) => s.find)
  async function scan(value: string) {
    const id = codeId(value)
    if (!id) throw new Error('Scan a CookNote recipe QR code.')
    const recipe = await find(user, id)
    if (router.canGoBack()) {
      select(recipe.id)
      router.back()
    }
  }
  return (
    <AppLayout fixed back title="Scan recipe">
      <CameraView scan accept={scan} />
    </AppLayout>
  )
}
