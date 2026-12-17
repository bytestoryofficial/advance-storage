import { PASSWORD_MIN_LENGTH } from '@advance-storage/shared/schemas/auth';

// ============================================ TYPES ============================================

/** Labels for how's a password's length compares with rules */
export type TPasswordLength = 'empty' | 'short' | 'ok' | 'good' | 'strong';

type TFilledBars = Readonly<Record<TPasswordLength, number>>;

// ============================================ CONSTANTS ============================================

/**
 * Lengths whete the meter moves up a level.
 * Bellow the first one -> API reject the password
 */
const GOOD_FROM: number = 8;
const STRONG_FROM: number = 12;

/** How many of the meter's 4 bars each level fills. */
export const FILLED_BARS: TFilledBars = {
  empty: 0,
  short: 1,
  ok: 2,
  good: 3,
  strong: 4,
};

// ============================================ PUBLIC API ============================================

/**
 * Rates a password by length alone, matching the only rule the API enforces
 *
 * @param length – Number of characters types so far.
 * @example passwordLength(7) // 'short'
 */
export const passwordLength = (length: number): TPasswordLength => {
  if (length === 0) return 'empty';
  if (length < PASSWORD_MIN_LENGTH) return 'short';
  if (length < GOOD_FROM) return 'ok';
  if (length < STRONG_FROM) return 'good';

  return 'strong';
};
