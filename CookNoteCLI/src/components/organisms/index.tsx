import { useNavigation, type NavigationProp } from '@react-navigation/native';
import type { RootStack } from '@/navigation/types';
import { Pressable, View } from 'react-native';
import { Icon, Row, Text } from '@/components/atoms';
import { RecipeCard } from '@/components/molecules';
import type { Recipe } from '@/types';
export function Header({ back = false }: { back?: boolean }) {
  const navigation = useNavigation<NavigationProp<RootStack>>();
  return (
    <Row>
      {back && (
        <Pressable
          accessibilityLabel="Go back"
          hitSlop={10}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-back" />
        </Pressable>
      )}
      <View style={{ flex: 1 }}>
        <Row>
          <Icon name="restaurant" size={20} />
          <Text kind="heading">CookNote</Text>
        </Row>
      </View>
      {!back && (
        <Pressable
          hitSlop={10}
          accessibilityLabel="Profile"
          onPress={() => navigation.navigate('Profile')}
        >
          <Icon size={29} name="person-circle-outline" />
        </Pressable>
      )}
    </Row>
  );
}
export function RecipeList({
  items,
  open,
  empty = 'No matching recipes.',
}: {
  items: Recipe[];
  open: (id: string) => void;
  empty?: string;
}) {
  return items.length ? (
    <>
      {items.map(r => (
        <RecipeCard key={r.id} recipe={r} open={() => open(r.id)} />
      ))}
    </>
  ) : (
    <Text kind="muted">{empty}</Text>
  );
}
