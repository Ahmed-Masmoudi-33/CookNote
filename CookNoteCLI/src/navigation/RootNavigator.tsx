import { useEffect } from 'react';
import {
  NavigationContainer,
  DarkTheme,
  DefaultTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Icon } from '@/components/atoms';
import { useTheme } from '@/theme';
import { useIdKey } from '@/store/useAuthStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import Auth from '@/screens/Auth';
import Discover from '@/screens/Discover';
import Category from '@/screens/Category';
import Detail from '@/screens/Detail';
import Recipes from '@/screens/Recipes';
import Form from '@/screens/Form';
import Shopping from '@/screens/Shopping';
import Journal from '@/screens/Journal';
import NewEntry from '@/screens/NewEntry';
import Entry from '@/screens/Entry';
import Profile from '@/screens/Profile';
import Scanner from '@/screens/Scanner';
import type {
  RootStack,
  Tabs,
  DiscoverStack,
  RecipesStack,
  JournalStack,
} from './types';

const Root = createNativeStackNavigator<RootStack>();
const Tab = createBottomTabNavigator<Tabs>();
const Browse = createNativeStackNavigator<DiscoverStack>();
const Collection = createNativeStackNavigator<RecipesStack>();
const Diary = createNativeStackNavigator<JournalStack>();
const hidden = { headerShown: false };
function DiscoverRoutes() {
  return (
    <Browse.Navigator screenOptions={hidden}>
      <Browse.Screen name="Browse" component={Discover} />
      <Browse.Screen name="Category" component={Category} />
      <Browse.Screen name="Detail" component={Detail} />
      <Browse.Screen name="Form" component={Form} />
    </Browse.Navigator>
  );
}
function RecipeRoutes() {
  return (
    <Collection.Navigator screenOptions={hidden}>
      <Collection.Screen name="Collection" component={Recipes} />
      <Collection.Screen name="Form" component={Form} />
      <Collection.Screen name="Detail" component={Detail} />
    </Collection.Navigator>
  );
}
function JournalRoutes() {
  return (
    <Diary.Navigator screenOptions={hidden}>
      <Diary.Screen name="Entries" component={Journal} />
      <Diary.Screen name="NewEntry" component={NewEntry} />
      <Diary.Screen name="Entry" component={Entry} />
    </Diary.Navigator>
  );
}
const icons = {
  Discover: 'compass-outline',
  Recipes: 'heart-outline',
  Shopping: 'basket-outline',
  Journal: 'book-outline',
} as const;
function tabIcon(name: keyof Tabs) {
  return function TabIcon({ color }: { color: string }) {
    return <Icon name={icons[name]} color={color} size={24} />;
  };
}
const tabIcons = {
  Discover: tabIcon('Discover'),
  Recipes: tabIcon('Recipes'),
  Shopping: tabIcon('Shopping'),
  Journal: tabIcon('Journal'),
};
function Home() {
  const theme = useTheme();
  const load = useRecipesStore(s => s.load);
  useEffect(() => {
    load();
  }, [load]);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.muted,
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.line,
        },
        tabBarIcon: tabIcons[route.name],
      })}
    >
      <Tab.Screen name="Discover" component={DiscoverRoutes} />
      <Tab.Screen
        name="Recipes"
        component={RecipeRoutes}
        options={{ title: 'My recipes' }}
      />
      <Tab.Screen name="Shopping" component={Shopping} />
      <Tab.Screen name="Journal" component={JournalRoutes} />
    </Tab.Navigator>
  );
}
export default function RootNavigator() {
  const user = useIdKey();
  const theme = useTheme();
  return (
    <NavigationContainer theme={theme.dark ? DarkTheme : DefaultTheme}>
      <Root.Navigator screenOptions={hidden}>
        {user ? (
          <>
            <Root.Screen name="Home" component={Home} />
            <Root.Screen name="Profile" component={Profile} />
            <Root.Screen
              name="Scanner"
              component={Scanner}
              options={{ presentation: 'modal' }}
            />
          </>
        ) : (
          <>
            <Root.Screen name="Login" component={Auth} />
            <Root.Screen name="Register" component={Auth} />
          </>
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
}
