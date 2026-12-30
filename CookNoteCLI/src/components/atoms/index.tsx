import { type ReactNode, type ComponentProps } from 'react';
import {
  Text as NativeText,
  TextInput,
  Pressable,
  View,
  Image,
  type TextInputProps,
  type TextStyle,
  type StyleProp,
} from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { useTheme } from '@/theme';
import { photos } from '@/utils/photos';
type SymbolName = ComponentProps<typeof Ionicons>['name'];
export function Icon({
  name,
  size = 22,
  color,
}: {
  name: SymbolName;
  size?: number;
  color?: string;
}) {
  const t = useTheme();
  return <Ionicons name={name} size={size} color={color ?? t.accent} />;
}
export function Text({
  children,
  kind = 'body',
  style,
}: {
  children: ReactNode;
  kind?: 'title' | 'heading' | 'body' | 'muted' | 'label' | 'error';
  style?: StyleProp<TextStyle>;
}) {
  const t = useTheme();
  const styles: Record<typeof kind, TextStyle> = {
    title: {
      fontFamily: 'serif',
      fontWeight: 'bold',
      fontSize: 32,
      lineHeight: 39,
    },
    heading: { fontFamily: 'serif', fontWeight: 'bold', fontSize: 21 },
    body: { fontSize: 16, lineHeight: 23 },
    muted: { color: t.muted, fontSize: 14, lineHeight: 20 },
    label: {
      fontSize: 12,
      fontWeight: '800',
      letterSpacing: 1.4,
      color: t.green,
      textTransform: 'uppercase',
    },
    error: { color: t.accent, fontWeight: '600' },
  };
  return (
    <NativeText style={[{ color: t.ink }, styles[kind], style]}>
      {children}
    </NativeText>
  );
}
export function Row({
  children,
  wrap = false,
}: {
  children: ReactNode;
  wrap?: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        flexWrap: wrap ? 'wrap' : 'nowrap',
      }}
    >
      {children}
    </View>
  );
}
export function Button({
  title,
  onPress,
  icon,
  soft = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  icon?: SymbolName;
  soft?: boolean;
  disabled?: boolean;
}) {
  const t = useTheme(),
    color = soft ? t.accent : 'white';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        opacity: disabled ? 0.45 : pressed ? 0.72 : 1,
        paddingHorizontal: 15,
        minHeight: 46,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7,
        backgroundColor: soft ? t.tint : '#B94728',
      })}
    >
      {icon && <Icon name={icon} color={color} size={19} />}
      <Text style={{ color, fontWeight: '700', fontSize: 15, flexShrink: 1 }}>
        {title}
      </Text>
    </Pressable>
  );
}
export function Input({
  label,
  error,
  ...props
}: TextInputProps & { label?: string; error?: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 6 }}>
      {label && (
        <Text style={{ fontWeight: '600', fontSize: 14 }}>{label}</Text>
      )}
      <TextInput
        accessibilityLabel={label ?? props.placeholder}
        placeholderTextColor={t.muted}
        {...props}
        style={[
          {
            backgroundColor: t.card,
            borderColor: error ? t.accent : t.line,
            borderWidth: 1,
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderRadius: 14,
            fontSize: 16,
            color: t.ink,
            minHeight: 49,
          },
          props.style,
        ]}
      />
      {!!error && <Text kind="error">{error}</Text>}
    </View>
  );
}
export function Badge({ title }: { title: string }) {
  const t = useTheme();
  return (
    <View
      style={{
        backgroundColor: t.tint,
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 20,
        alignSelf: 'flex-start',
      }}
    >
      <Text style={{ fontWeight: '700', fontSize: 13, color: t.accent }}>
        {title}
      </Text>
    </View>
  );
}
export function Picture({
  image,
  height = 205,
  label,
}: {
  image: string;
  height?: number;
  label?: string;
}) {
  const t = useTheme();
  return image ? (
    <Image
      accessibilityLabel={label}
      source={photos[image] ?? { uri: image }}
      style={{ width: '100%', height, borderRadius: 20 }}
    />
  ) : (
    <View
      style={{
        height,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: t.tint,
        borderRadius: 20,
      }}
    >
      <Icon name="restaurant-outline" size={42} />
    </View>
  );
}
