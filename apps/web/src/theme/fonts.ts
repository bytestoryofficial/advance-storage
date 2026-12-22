import { DM_Sans, Onest } from 'next/font/google';

// ============================================ FONTS ============================================

/**
 * Latin text. DM Sans ships no Cyrillic, so Russian/Ukrainian glyphs fall through to Onest.
 *
 * `adjustFontFallback: false` -> by default next/font adds a size-adjusted Arial right after
 * the font, to avoid layout shift while it loads.
 */
const dmSans = DM_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-dm-sans',
  adjustFontFallback: false,
});

/** Cyrillic text. It keeps next/font's adjusted fallback. */
const onest = Onest({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-onest',
});

export const fontVariables: string = `${dmSans.variable} ${onest.variable}`;
