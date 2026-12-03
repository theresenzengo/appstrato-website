import en from './en.json';

const dictionaries = { en } as const;
export type Locale = keyof typeof dictionaries;

/** Interface strings for a locale. Page copy lives in the pages and src/content/<locale>/. */
export function useStrings(locale: Locale = 'en') {
  return dictionaries[locale];
}

/** Replace {name} placeholders. */
export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? `{${k}}`));
}
