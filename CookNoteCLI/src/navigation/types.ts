import type { Category } from '@/types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStack = {
  Login: undefined;
  Register: undefined;
  Home: undefined;
  Profile: undefined;
  Scanner: undefined;
};
export type Tabs = {
  Discover: undefined;
  Recipes: undefined;
  Shopping: undefined;
  Journal: undefined;
};
type RecipeRoutes = { Detail: { id: string }; Form: { id?: string } };
export type DiscoverStack = RecipeRoutes & {
  Browse: undefined;
  Category: { category: Category };
};
export type RecipesStack = RecipeRoutes & { Collection: undefined };
export type JournalStack = {
  Entries: undefined;
  NewEntry: undefined;
  Entry: { id: string };
};
export type RecipeProps<R extends keyof RecipeRoutes> = NativeStackScreenProps<
  RecipeRoutes,
  R
>;
