import { afterEach, describe, expect, it } from 'vitest';
import { FR } from './i18n.fr';
import { t as pageT } from './i18n-page';
import { setLocale, t } from './i18n';

describe('page alias strings', () => {
  afterEach(() => setLocale('en'));

  it('matches the popup French catalog for every alias-menu string', () => {
    const keys = [
      'Use a Frame email alias (Alt+Down)',
      'Use a Frame email alias',
      'Frame email alias',
      'Frame alias',
      'Loading your aliases…',
      'Open Frame from the toolbar to sign in again.',
      'New alias for this site',
      'Remembers it was made on {site}',
      'Forwards to your Frame email',
      'You can’t make another alias right now. Manage aliases from Frame’s settings.',
      'Making a new alias…',
      'Used on this site',
      'Fill this alias',
      'Frame isn’t responding. Reload this page and try again.',
    ];
    for (const key of keys) {
      expect(FR[key]).toBeTruthy();
      expect(pageT(key, { site: 'shop.example' })).toBe(key.replace('{site}', 'shop.example'));
    }
    setLocale('fr');
    expect(t('Frame alias')).toBe(FR['Frame alias']);
  });
});
