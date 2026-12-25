/** What the content script reads from an input to decide if it takes an email address. */
export interface FieldHints {
  type: string;
  name: string;
  id: string;
  autocomplete: string;
  placeholder: string;
  ariaLabel: string;
}

const TEXTLIKE = new Set(['', 'text', 'email']);
const EMAIL_WORD = /e-?mail|courriel|correo/i;
const NOT_EMAIL = /(search|subject|message|comment|password|passwd|otp|code)/i;

/** `type=email`, `autocomplete=email`, or a text input whose name, id, placeholder or label says email. */
export function looksLikeEmailField(hints: FieldHints): boolean {
  const type = hints.type.trim().toLowerCase();
  if (!TEXTLIKE.has(type)) return false;
  const autocomplete = hints.autocomplete.toLowerCase().split(/\s+/);
  if (autocomplete.includes('email')) return true;
  if (type === 'email') return true;
  const words = [hints.name, hints.id, hints.placeholder, hints.ariaLabel];
  if (words.some((word) => NOT_EMAIL.test(word))) return false;
  return words.some((word) => EMAIL_WORD.test(word));
}
