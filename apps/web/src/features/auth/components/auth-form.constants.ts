/**
 * Keeps the label above the field at all times, as in the design, so the placeholder
 * is visible before focus. Shared by every field in the auth forms.
 */
export const STATIC_LABEL_PROPS = { inputLabel: { shrink: true } } as const;

/** Masked dots for empty password fields: a symbol, not text. */
export const PASSWORD_PLACEHOLDER: string = '••••••••••••';
