import type { ReactNode } from 'react';

// ============================================ CONSTANTS ============================================

/** «15%», «2», «5-й», «0.5»: kept whole, with a Russian ordinal ending if there is one. */
const NUMBER: RegExp = /(\d+(?:[.,]\d+)?%?(?:-[а-яё]+)?)/gi;

// ============================================ HELPER ============================================

/**
 * Text with its numbers in bold, so the values of an ability stand out.
 * `split` with a capture group keeps the numbers at the odd positions.
 */
export const highlightNumbers = (text: string): ReactNode[] =>
  text
    .split(NUMBER)
    .map((part: string, index: number) =>
      index % 2 === 1 ? <strong key={index}>{part}</strong> : part,
    );
