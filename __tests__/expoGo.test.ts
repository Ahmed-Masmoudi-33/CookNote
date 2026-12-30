import { storage } from '@/store/storage'
import { CameraView } from '@/components/organisms/CameraView'
jest.mock('expo', () => ({ isRunningInExpoGo: () => true }))
jest.mock('react-native-mmkv', () => {
  throw new Error('Expo Go cannot load MMKV')
})
jest.mock('@/components/organisms/NativeCamera', () => {
  throw new Error('Expo Go cannot load VisionCamera')
})
jest.mock('@/components/organisms/GoCamera', () => ({ CameraView: () => null }))
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
}))
test('Expo Go opens camera and persists data without Nitro modules', async () => {
  expect(CameraView).toBeDefined()
  const db = storage<number>()
  await db?.setItem('go-test', { state: 42 })
  expect(await db?.getItem('go-test')).toEqual({ state: 42 })
})
