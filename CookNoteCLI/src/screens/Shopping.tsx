import { useMemo } from 'react';
import { SectionList, Pressable, Alert, View } from 'react-native';
import { useIdKey } from '@/store/useAuthStore';
import { useShoppingStore, usePurchased } from '@/store/useShoppingStore';
import { useTheme } from '@/theme';
import { Button, Icon, Row, Text } from '@/components/atoms';
import AppLayout from '@/components/templates/AppLayout';
import type { ShoppingItem } from '@/types';
export default function Shopping() {
  const user = useIdKey(),
    t = useTheme(),
    count = usePurchased(user);
  const items = useShoppingStore(s => s.items[user]),
    toggle = useShoppingStore(s => s.toggle),
    clear = useShoppingStore(s => s.clear);
  const sections = useMemo(() => {
    const groups = new Map<string, ShoppingItem[]>();
    for (const i of items ?? []) {
      const group = groups.get(i.recipeId) ?? [];
      group.push(i);
      groups.set(i.recipeId, group);
    }
    return Array.from(groups, ([key, data]) => ({
      key,
      title: data[0]?.title,
      data,
    }));
  }, [items]);
  return (
    <AppLayout fixed title="Shopping list">
      <Text kind="label">
        {count} / {items?.length ?? 0} purchased
      </Text>
      <SectionList
        sections={sections}
        keyExtractor={i => i.id}
        ListEmptyComponent={
          <Text kind="muted">
            Add ingredients from any recipe to get started.
          </Text>
        }
        renderSectionHeader={({ section }) => (
          <View style={{ backgroundColor: t.bg, paddingVertical: 12 }}>
            <Text kind="heading">{section.title}</Text>
          </View>
        )}
        renderItem={({ item: i }) => (
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: i.bought }}
            style={{
              padding: 13,
              borderRadius: 12,
              backgroundColor: t.card,
              marginBottom: 5,
            }}
            onPress={() => toggle(user, i.id)}
          >
            <Row>
              <Icon name={i.bought ? 'checkbox' : 'square-outline'} />
              <Text
                style={{
                  flex: 1,
                  textDecorationLine: i.bought ? 'line-through' : 'none',
                }}
              >
                {i.name}
              </Text>
              <Text kind="muted">
                {i.quantity} {i.unit}
              </Text>
            </Row>
          </Pressable>
        )}
      />
      {!!items?.length && (
        <Row wrap>
          <Button
            soft
            title="Remove bought"
            disabled={!count}
            onPress={() => clear(user, false)}
          />
          <Button
            soft
            title="Clear all"
            onPress={() =>
              Alert.alert('Clear the list?', undefined, [
                { text: 'Cancel' },
                {
                  text: 'Clear',
                  style: 'destructive',
                  onPress: () => clear(user, true),
                },
              ])
            }
          />
        </Row>
      )}
    </AppLayout>
  );
}
