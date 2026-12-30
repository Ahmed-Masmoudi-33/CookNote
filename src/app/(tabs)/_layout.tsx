import { Tabs } from 'expo-router'
import { useEffect } from 'react'
import { Icon } from '@/components/atoms'
import { useTheme } from '@/theme'
import { useRecipesStore } from '@/store/useRecipesStore'
const tabs = [
  ['discover', 'Discover', 'compass-outline'],
  ['recipes', 'My recipes', 'heart-outline'],
  ['shopping', 'Shopping', 'basket-outline'],
  ['journal', 'Journal', 'book-outline'],
] as const
export default function Layout() {
  const t = useTheme()
  const load = useRecipesStore((s) => s.load)
  useEffect(() => {
    load()
  }, [load])
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line },
        tabBarLabelStyle: { fontWeight: '600' },
      }}
    >
      {tabs.map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color }) => (
              <Icon
                name={icon}
                color={typeof color === 'string' ? color : undefined}
                size={24}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  )
}
