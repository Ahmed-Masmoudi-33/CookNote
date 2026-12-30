import { KeyboardAvoidingView, ScrollView, View, Platform } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import type { PropsWithChildren } from 'react'
import { Header } from '@/components/organisms'
import { Text } from '@/components/atoms'
import { spacing, useTheme } from '@/theme'
export default function AppLayout({
  children,
  title,
  back,
  auth,
  fixed,
}: PropsWithChildren<{
  title?: string
  back?: boolean
  auth?: boolean
  fixed?: boolean
}>) {
  const t = useTheme()
  const heading = (
    <>
      {!auth && <Header back={back} />}
      {title && <Text kind="title">{title}</Text>}
    </>
  )
  const style = { padding: spacing.page, gap: spacing.gap }
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: t.bg }}
      edges={back || auth ? ['top', 'bottom'] : ['top']}
    >
      <StatusBar style={t.dark ? 'light' : 'dark'} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {fixed ? (
          <View style={{ ...style, flex: 1 }}>
            {heading}
            {children}
          </View>
        ) : (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ ...style, paddingBottom: 40 }}
          >
            {heading}
            {children}
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
