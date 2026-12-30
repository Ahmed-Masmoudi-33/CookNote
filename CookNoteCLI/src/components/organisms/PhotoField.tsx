import { useState } from 'react';
import { Modal, Alert } from 'react-native';
import { DocumentDirectoryPath, copyFile } from '@dr.pogodin/react-native-fs';
import { randomUUID } from 'react-native-quick-crypto';
import { launchImageLibrary } from 'react-native-image-picker';
import { Button, Picture, Row } from '@/components/atoms';
import { CameraView } from './CameraView';
import AppLayout from '@/components/templates/AppLayout';
export function PhotoField({
  value,
  set,
}: {
  value: string;
  set: (uri: string) => void;
}) {
  const [show, setShow] = useState(false);
  async function copy(uri: string) {
    const extension =
      uri.match(/\.(jpe?g|png|webp|heic|heif)$/i)?.[0] ?? '.jpg';
    const target = DocumentDirectoryPath + '/' + randomUUID() + extension;
    await copyFile(uri.replace(/^file:\/\//, ''), target);
    set('file://' + target);
    setShow(false);
  }
  async function gallery() {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
      });
      if (result.errorCode) throw new Error(result.errorCode);
      if (result.assets?.[0]?.uri) await copy(result.assets[0].uri);
    } catch {
      Alert.alert('Cannot save this photo. Please try another image.');
    }
  }
  return (
    <>
      {value && <Picture image={value} />}
      <Row wrap>
        <Button
          soft
          title="Camera"
          icon="camera-outline"
          onPress={() => setShow(true)}
        />
        <Button soft title="Gallery" icon="image-outline" onPress={gallery} />
      </Row>
      <Modal visible={show} onRequestClose={() => setShow(false)}>
        <AppLayout auth fixed>
          <Button title="Cancel" soft onPress={() => setShow(false)} />
          {show && <CameraView accept={copy} />}
        </AppLayout>
      </Modal>
    </>
  );
}
