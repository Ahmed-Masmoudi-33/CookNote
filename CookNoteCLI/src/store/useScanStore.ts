import { create } from 'zustand';
export const useScanStore = create<{
  id: string;
  select: (id: string) => void;
}>(set => ({ id: '', select: id => set({ id }) }));
