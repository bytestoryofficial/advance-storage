// ============================================ PUBLIC API ============================================

/**
 * Returns a shuffled copy (Fisher–Yates): every order is equally likely, and the input is untouched.
 *
 * Sort algorithms compare elements a varying number of times, so some orders come up far more often.
 *
 * @param items - Any array; it isn't modified.
 * @example shuffle([1, 2, 3]) // e.g. [3, 1, 2]
 */
export const shuffle = <T>(items: readonly T[]): T[] => {
  const result: T[] = [...items];

  for (let index: number = result.length - 1; index > 0; index -= 1) {
    const swapWith: number = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapWith]] = [result[swapWith] as T, result[index] as T];
  }

  return result;
};
