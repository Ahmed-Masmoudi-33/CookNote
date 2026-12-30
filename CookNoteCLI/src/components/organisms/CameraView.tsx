import { useRef, useState } from 'react';
import { Linking, View } from 'react-native';
import {
  Camera,
  usePhotoOutput,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import { CodeScanner } from 'react-native-vision-camera-barcode-scanner';
import { Button, Text } from '@/components/atoms';
import { Feedback } from '@/components/molecules';
export function CameraView({
  scan = false,
  accept,
}: {
  scan?: boolean;
  accept: (value: string) => Promise<void>;
}) {
  const { hasPermission, requestPermission, canRequestPermission } =
    useCameraPermission();
  const device = useCameraDevice('back');
  const output = usePhotoOutput({ containerFormat: 'jpeg' });
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const lock = useRef(false);
  async function take(code?: string) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await accept(code ?? (await output.capturePhotoToFile({}, {})).filePath);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Camera unavailable.');
    } finally {
      setBusy(false);
    }
  }
  if (!hasPermission)
    return (
      <>
        <Text>
          Camera access is needed to {scan ? 'scan a recipe' : 'take a photo'}.
          Allow it in Settings if access was denied.
        </Text>
        {canRequestPermission && (
          <Button title="Allow camera" onPress={() => requestPermission()} />
        )}
        <Button
          soft
          title="Open settings"
          onPress={() => Linking.openSettings()}
        />
      </>
    );
  if (!device) return <Text>No rear camera found.</Text>;
  if (error)
    return (
      <Feedback
        error={error}
        retry={() => {
          lock.current = false;
          setError('');
        }}
      />
    );
  return (
    <View style={{ flex: 1, gap: 12 }}>
      {scan ? (
        <CodeScanner
          style={{ flex: 1 }}
          isActive={!busy}
          barcodeFormats={['qr-code']}
          onBarcodeScanned={codes => {
            const value = codes[0]?.rawValue;
            if (value) take(value);
          }}
          onError={e => setError(e.message)}
        />
      ) : (
        <>
          <Camera
            device={device}
            isActive
            style={{ flex: 1 }}
            outputs={[output]}
            onError={e => setError(e.message)}
          />
          <Button
            title={busy ? 'Saving…' : 'Take photo'}
            disabled={busy}
            onPress={() => take()}
          />
        </>
      )}
    </View>
  );
}
