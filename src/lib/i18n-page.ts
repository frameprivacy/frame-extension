/**
 * Strings for the alias menu that runs in web pages. Kept apart from the popup
 * dictionary so every visit does not parse the full French catalog.
 */
import { detectLocale, type Locale } from './locale';

type Vars = Record<string, string | number>;

const FR_PAGE: Readonly<Record<string, string>> = {
  'Use a Frame email alias (Alt+Down)': 'Utiliser un alias de courriel Frame (Alt+Bas)',
  'Use a Frame email alias': 'Utiliser un alias de courriel Frame',
  'Frame email alias': 'Alias de courriel Frame',
  'Frame alias': 'Alias Frame',
  'Loading your aliases…': 'Chargement de vos alias…',
  'Open Frame from the toolbar to sign in again.': 'Ouvrez Frame depuis la barre d’outils pour vous reconnecter.',
  'New alias for this site': 'Nouvel alias pour ce site',
  'Remembers it was made on {site}': 'Retient qu’il a été créé sur {site}',
  'Forwards to your Frame email': 'Transfère vers votre courriel Frame',
  'You can’t make another alias right now. Manage aliases from Frame’s settings.':
    'Vous ne pouvez pas créer d’autre alias pour le moment. Gérez vos alias dans les réglages de Frame.',
  'Making a new alias…': 'Création d’un nouvel alias…',
  'Used on this site': 'Utilisé sur ce site',
  'Fill this alias': 'Remplir avec cet alias',
  'Frame isn’t responding. Reload this page and try again.': 'Frame ne répond pas. Rechargez cette page et réessayez.',
};

const current: Locale = detectLocale(typeof navigator === 'undefined' ? undefined : navigator.language);

export function locale(): Locale {
  return current;
}

function fill(text: string, vars?: Vars): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match));
}

export function t(english: string, vars?: Vars): string {
  return fill(current === 'fr' ? (FR_PAGE[english] ?? english) : english, vars);
}
