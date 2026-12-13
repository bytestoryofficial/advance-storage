/**
 * Converters for `register(..., { setValueAs })`: an `<input>` always gives a string,
 * the schemas expect numbers and nullable values.
 */

const isEmpty = (value: unknown): boolean => value === '' || value === null || value === undefined;

/** Empty -> `undefined` (field left out of the request). Never 0: "no price" isn't "free". */
export const toOptionalNumber = (value: unknown): number | undefined =>
  isEmpty(value) ? undefined : Number(value);

/** Empty -> `null` (value cleared). Used by edits, where `undefined` would mean "unchanged". */
export const toNullableNumber = (value: unknown): number | null =>
  isEmpty(value) ? null : Number(value);

/** Blank -> `undefined`. */
export const toOptionalText = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined;

/** Blank -> `null`. */
export const toNullableText = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() !== '' ? value : null;
