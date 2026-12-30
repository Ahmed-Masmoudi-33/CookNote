import { useAuthStore as auth } from '@/store/useAuthStore';
jest.mock('react-native-mmkv', () => ({
  createMMKV: () => {
    const data = new Map<string, string>();
    return {
      getString: (k: string) => data.get(k),
      set: (k: string, v: string) => data.set(k, v),
      remove: (k: string) => data.delete(k),
    };
  },
}));
jest.mock('react-native-quick-crypto', () => {
  const crypto =
    jest.requireActual<typeof import('node:crypto')>('node:crypto');
  return {
    randomUUID: crypto.randomUUID,
    pbkdf2: crypto.pbkdf2,
  };
});
test('sign-up, duplicate rejection, sign-out and login restore the account', async () => {
  const { authenticate, logout, dark } = auth.getState();
  const password = 'pepper-soup-2026';
  await authenticate('Chef@Example.org', password, 'Chef');
  const id = auth.getState().session;
  expect(id).toBeTruthy();
  expect(JSON.stringify(auth.getState())).not.toContain(password);
  dark(true);
  logout();
  expect(auth.getState().session).toBe('');
  await authenticate('chef@example.org', password, 'Second name');
  expect(auth.getState().error).toMatch(/already/);
  await authenticate('chef@example.org', 'incorrect');
  const message = auth.getState().error;
  expect(message).toBeTruthy();
  await authenticate('unknown@example.org', password);
  expect(auth.getState().error).toEqual(message);
  await authenticate('chef@example.org', password);
  expect(auth.getState().session).toBe(id);
  expect(auth.getState().themes[id]).toBe(true);
}, 30000);
