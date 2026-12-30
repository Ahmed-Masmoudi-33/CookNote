export const emailValid = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
export const positive = (n: unknown): n is number =>
  typeof n === 'number' && Number.isFinite(n) && n > 0;
export const nonempty = (s: unknown): s is string =>
  typeof s === 'string' && s.trim().length > 0;
export function validDate(s: string) {
  const date = new Date(s + 'T12:00:00Z');
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === s;
}
export function codeId(value: string) {
  return /^cooknote:\/\/recipe\/([a-zA-Z0-9-]+)$/.exec(value)?.[1];
}
