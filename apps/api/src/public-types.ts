import type { IShowcaseItem } from './modules/items/items.types.js';

/**
 * Types the frontend may import. Types only: `import type` keeps all API code out of the browser.
 */
export type { IErrorBody, IValidationIssue, TErrorCode } from './lib/http-error.js';
export type { IShowcaseItem };
