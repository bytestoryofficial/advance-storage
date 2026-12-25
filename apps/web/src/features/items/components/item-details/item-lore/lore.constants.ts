// ============================================ EFFECTS ============================================

/** A colour per potion effect, close to its in-game particles. Keys are lower case. */
export const EFFECT_COLORS: Readonly<Record<string, string>> = {
  регенерация: '#D85FAE',
  'ночное зрение': '#9BDB4D',
  'плавное падение': '#E8C2A8',
  прыгучесть: '#EDE36B',
  скорость: '#6FC4E8',
  спешка: '#D9C043',
  сила: '#C2453A',
  сопротивление: '#8E93A8',
  огнестойкость: '#E8913A',
  'подводное дыхание': '#4A86D9',
  невидимость: '#C3C7D4',
  удача: '#5CB82E',
  насыщение: '#E0502F',
  исцеление: '#F0525F',
  поглощение: '#E8B23A',
  'дыхание дельфина': '#7FB6E8',
  'сила источника': '#4FC7C0',
};

/** For effects missing above. */
export const NEUTRAL_EFFECT_COLOR: string = '#9B9CA8';

/** An effect's colour, whatever its letter case. */
export const effectColor = (effect: string): string =>
  EFFECT_COLORS[effect.trim().toLowerCase()] ?? NEUTRAL_EFFECT_COLOR;

// ============================================ TEXT ============================================

const ROMAN: readonly (readonly [number, string])[] = [
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

/** Enchantment levels as the game writes them: 5 as V. Above 10, plain digits. */
export const toRoman = (level: number): string => {
  if (level < 1 || level > 10) return String(level);

  let rest: number = level;
  let result: string = '';

  for (const [value, numeral] of ROMAN) {
    while (rest >= value) {
      result += numeral;
      rest -= value;
    }
  }

  return result;
};

/** «регенерация» as «Регенерация». */
export const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** An unknown enchantment id as a readable name: `wind_burst` as «Wind burst». */
export const prettifyId = (id: string): string => capitalize(id.replace(/_/g, ' '));
