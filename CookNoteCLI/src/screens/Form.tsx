import { useState } from 'react';
import { View } from 'react-native';
import { randomUUID } from 'react-native-quick-crypto';
import type { RecipeProps } from '@/navigation/types';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useIdKey } from '@/store/useAuthStore';
import {
  categories,
  difficulties,
  type RecipeDraft,
  type Category,
  type Difficulty,
} from '@/types';
import { isRecipe } from '@/utils/guards';
import { PhotoField } from '@/components/organisms/PhotoField';
import AppLayout from '@/components/templates/AppLayout';
import { Choices } from '@/components/molecules';
import { Button, Text, Input, Row } from '@/components/atoms';
const blank = { name: '', quantity: '', unit: '' };
export default function Form({ navigation, route }: RecipeProps<'Form'>) {
  const { id } = route.params;
  const user = useIdKey(),
    r = useRecipesStore(s => s.mine[user]?.find(x => x.id === id)),
    save = useRecipesStore(s => s.save);
  const [title, setTitle] = useState(r?.title ?? ''),
    [category, setCategory] = useState<Category>(r?.category ?? 'Mains'),
    [difficulty, setDifficulty] = useState<Difficulty>(r?.difficulty ?? 'Easy');
  const [time, setTime] = useState(r?.durationMin.toString() ?? ''),
    [servings, setServings] = useState(r?.servings.toString() ?? '2'),
    [image, setImage] = useState(r?.image ?? '');
  const [ingredients, setIngredients] = useState(
      r?.ingredients.map(i => ({ ...i, quantity: String(i.quantity) })) ?? [
        blank,
      ],
    ),
    [steps, setSteps] = useState(r?.steps ?? ['']),
    [error, setError] = useState('');
  function submit() {
    const draft: RecipeDraft = {
      title: title.trim(),
      image,
      difficulty,
      category,
      durationMin: Number(time),
      servings: Number(servings),
      ingredients: ingredients.map(i => ({
        name: i.name.trim(),
        unit: i.unit.trim(),
        quantity: Number(i.quantity.replace(',', '.')),
      })),
      steps: steps.map(s => s.trim()),
    };
    const recipe = { ...draft, id: r?.id ?? randomUUID() };
    if (!isRecipe(recipe))
      return setError(
        'Enter a title, whole minutes, 1–8 servings, and at least one complete ingredient and step. Quantities must be positive.',
      );
    save(user, recipe);
    if (r) navigation.goBack();
    else navigation.replace('Detail', { id: recipe.id });
  }
  return (
    <AppLayout title={r ? 'Edit recipe' : 'New recipe'} back>
      <PhotoField value={image} set={setImage} />
      <Input label="Recipe title" value={title} onChangeText={setTitle} />
      <Text kind="label">Category</Text>
      <Choices options={categories} value={category} set={setCategory} />
      <Text kind="label">Difficulty</Text>
      <Choices options={difficulties} value={difficulty} set={setDifficulty} />
      <Row>
        <View style={{ flex: 1 }}>
          <Input
            label="Minutes"
            keyboardType="number-pad"
            value={time}
            onChangeText={setTime}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Input
            label="Servings"
            keyboardType="number-pad"
            value={servings}
            onChangeText={setServings}
          />
        </View>
      </Row>
      <Text kind="heading">Ingredients</Text>
      {ingredients.map((item, index) => (
        <View key={index} style={{ gap: 8 }}>
          {(['name', 'quantity', 'unit'] as const).map(key => (
            <Input
              key={key}
              placeholder={
                {
                  name: 'Ingredient',
                  quantity: 'Quantity',
                  unit: 'Unit (g, pcs, tsp)',
                }[key]
              }
              keyboardType={key === 'quantity' ? 'decimal-pad' : 'default'}
              value={item[key]}
              onChangeText={v =>
                setIngredients(
                  ingredients.map((x, k) =>
                    k === index ? { ...x, [key]: v } : x,
                  ),
                )
              }
            />
          ))}
          <Button
            soft
            title="Remove ingredient"
            onPress={() =>
              setIngredients(ingredients.filter((_, i) => i !== index))
            }
          />
        </View>
      ))}
      <Button
        title="Add ingredient"
        onPress={() => setIngredients([...ingredients, blank])}
      />
      <Text kind="heading">Method</Text>
      {steps.map((step, index) => (
        <View key={index} style={{ gap: 8 }}>
          <Input
            label={'Step ' + (index + 1)}
            multiline
            value={step}
            onChangeText={v =>
              setSteps(steps.map((s, i) => (i === index ? v : s)))
            }
          />
          <Button
            soft
            title="Remove step"
            onPress={() => setSteps(steps.filter((_, i) => i !== index))}
          />
        </View>
      ))}
      <Button soft title="Add step" onPress={() => setSteps([...steps, ''])} />
      {!!error && <Text kind="error">{error}</Text>}
      <Button title="Save recipe" onPress={submit} />
    </AppLayout>
  );
}
