// Minimal i18n. Sinhala and Tamil strings are DRAFTS: they must be reviewed by
// native speakers before usability testing (declare this in the report).

import type { Language } from '@/core';
import { useAppStore } from '@/store/useAppStore';

import en from './en.json';
import si from './si.json';
import ta from './ta.json';

export type TKey = keyof typeof en;
const dict: Record<Language, Partial<Record<TKey, string>>> = { en, si, ta };

export function translate(lang: Language, key: TKey, vars?: Record<string, string | number>): string {
  let s = dict[lang][key] ?? en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}

export function useT() {
  const lang = useAppStore((s) => s.language);
  return (key: TKey, vars?: Record<string, string | number>) => translate(lang, key, vars);
}

export const LANGUAGE_LABELS: Record<Language, string> = { si: 'සිංහල', ta: 'தமிழ்', en: 'EN' };
