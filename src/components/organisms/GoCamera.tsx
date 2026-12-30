import { CameraView as ExpoCamera, useCameraPermissions } from 'expo-camera'
import { useRef, useState } from 'react'
import { Linking } from 'react-native'
import { Button, Text } from '@/components/atoms'
import { Feedback } from '@/components/molecules'

export function CameraView({
  scan = false,
  accept,
}: {
  scan?: boolean
  accept: (value: string) => Promise<void>
}) {
  const [permission, request] = useCameraPermissions()
  const camera = useRef<ExpoCamera>(null)
  const locked = useRef(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function capture(code?: string) {
    if (locked.current) return
    locked.current = true
    setBusy(true)
    try {
      const value =
        code ?? (await camera.current?.takePictureAsync({ quality: 0.85 }))?.uri
      if (!value) throw new Error('No photo captured. Please try again.')
      await accept(value)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not use camera.')
    } finally {
      setBusy(false)
    }
  }
  if (!permission) return <Text>Checking camera access…</Text>
  if (!permission.granted)
    return (
      <>
        <Text>
          Enable camera access in Expo Go to take photos or scan recipe codes.
        </Text>
        {permission.canAskAgain && (
          <Button title="Allow camera" onPress={() => request()} />
        )}
        <Button title="Open settings" onPress={() => Linking.openSettings()} />
      </>
    )
  if (error)
    return (
      <Feedback
        error={error}
        retry={() => {
          locked.current = false
          setError('')
        }}
      />
    )
  return (
    <>
      <ExpoCamera
        ref={camera}
        style={{ flex: 1 }}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={scan ? ({ data }) => capture(data) : undefined}
        onMountError={(e) => setError(e.message)}
      />
      {!scan && (
        <Button title="Take photo" onPress={() => capture()} disabled={busy} />
      )}
    </>
  )
}
