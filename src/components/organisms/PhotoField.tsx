import { useState } from 'react'
import { Modal, Alert } from 'react-native'
import { File, Paths } from 'expo-file-system'
import { randomUUID } from 'expo-crypto'
import { launchImageLibraryAsync } from 'expo-image-picker'
import { Button, Picture, Row } from '@/components/atoms'
import { CameraView } from './CameraView'
import AppLayout from '@/components/templates/AppLayout'
export function PhotoField({
  value,
  set,
}: {
  value: string
  set: (uri: string) => void
}) {
  const [show, setShow] = useState(false)
  async function copy(uri: string) {
    const source = new File(uri.startsWith('/') ? 'file://' + uri : uri)
    const target = new File(
      Paths.document,
      randomUUID() + (source.extension || '.jpg'),
    )
    source.copy(target)
    set(target.uri)
    setShow(false)
  }
  async function gallery() {
    try {
      const result = await launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      })
      if (result.assets?.[0]) await copy(result.assets[0].uri)
    } catch {
      Alert.alert('Cannot save this photo. Please try another image.')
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
  )
}
