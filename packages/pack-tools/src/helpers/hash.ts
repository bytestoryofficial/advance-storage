import { createHash } from 'node:crypto';

/** `<first 16 hex chars of SHA-256>.<ext>`: same bytes, same name. */
export const contentName = (bytes: Uint8Array, extension: string): string => {
  return `${createHash('sha256').update(bytes).digest('hex').slice(0, 16)}.${extension}`;
};
