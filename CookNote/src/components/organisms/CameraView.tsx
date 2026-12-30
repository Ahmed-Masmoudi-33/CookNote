import { isRunningInExpoGo } from 'expo'

// Expo Go has no Nitro runtime. Only evaluate the camera module for this client.
const camera: typeof import('./NativeCamera') = isRunningInExpoGo()
  ? require('./GoCamera')
  : require('./NativeCamera')
export const CameraView = camera.CameraView
