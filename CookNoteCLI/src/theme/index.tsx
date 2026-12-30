import { createContext, useContext, type PropsWithChildren } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
const light = {
  dark: false,
  bg: '#FFF8EF',
  card: '#FFFFFF',
  ink: '#30231D',
  muted: '#75645A',
  accent: '#B94728',
  green: '#556B43',
  line: '#E9DCCE',
  tint: '#F8E6DA',
};
const night = {
  dark: true,
  bg: '#1F1916',
  card: '#302722',
  ink: '#FFF8EF',
  muted: '#D2BFB0',
  accent: '#FF997B',
  green: '#BAD397',
  line: '#54463C',
  tint: '#492F25',
};
const ThemeContext = createContext(light);
export function ThemeProvider({ children }: PropsWithChildren) {
  const dark = useAuthStore(s => s.themes[s.session] ?? false);
  return (
    <ThemeContext.Provider value={dark ? night : light}>
      {children}
    </ThemeContext.Provider>
  );
}
export const useTheme = () => useContext(ThemeContext);
export const spacing = { page: 20, gap: 14 };
