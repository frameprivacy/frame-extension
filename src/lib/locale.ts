export type Locale = 'en' | 'fr';

export function detectLocale(language: string | undefined): Locale {
  return typeof language === 'string' && /^fr(?:-|$)/i.test(language) ? 'fr' : 'en';
}
