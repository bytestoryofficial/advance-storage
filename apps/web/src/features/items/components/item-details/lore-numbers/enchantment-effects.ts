import {
  ENCHANTMENT_MAX_LEVEL,
  type TItemEnchantment,
} from '@advance-storage/shared/schemas/item-lore';

import type { TItemKind } from '../../../items.types';

// ============================================ TYPES ============================================

/** What an enchantment changes; each key has its own label in `itemPage.lore.numbers.effect`. */
export type TEffectKey =
  | 'damage'
  | 'undeadDamage'
  | 'arthropodDamage'
  | 'aquaticDamage'
  | 'arrowDamage'
  | 'miningSpeed'
  | 'durability'
  | 'protection'
  | 'fireProtection'
  | 'blastProtection'
  | 'projectileProtection'
  | 'fallProtection'
  | 'xpRepair';

/** How the number is written: `+4.5`, `+200%`, `−24%`, `×6`, `2`. */
export type TEffectUnit = 'plus' | 'percentUp' | 'percentDown' | 'times' | 'plain';

export interface IEnchantmentEffect {
  id: string;
  level: number;
  key: TEffectKey;
  unit: TEffectUnit;
  value: number;
  // Vanilla's highest level and the same effect there; null when vanilla has no such level
  maxLevel: number | null;
  vanilla: number | null;
}

interface IFormula {
  key: TEffectKey;
  unit: TEffectUnit;
  at: (level: number, kind: TItemKind) => number;
}

// ============================================ FORMULAS ============================================

/**
 * Vanilla Java formulas, per level. Armour wears differently with Unbreaking:
 * a hit still costs durability 60% of the time, plus 40% / (level + 1).
 */
const FORMULAS: Readonly<Record<string, IFormula>> = {
  sharpness: { key: 'damage', unit: 'plus', at: (level) => 0.5 * level + 0.5 },
  smite: { key: 'undeadDamage', unit: 'plus', at: (level) => 2.5 * level },
  bane_of_arthropods: { key: 'arthropodDamage', unit: 'plus', at: (level) => 2.5 * level },
  impaling: { key: 'aquaticDamage', unit: 'plus', at: (level) => 2.5 * level },
  power: { key: 'arrowDamage', unit: 'percentUp', at: (level) => 25 * (level + 1) },
  efficiency: { key: 'miningSpeed', unit: 'plus', at: (level) => level * level + 1 },
  unbreaking: {
    key: 'durability',
    unit: 'times',
    at: (level, kind) => (kind === 'armor' ? 1 / (0.6 + 0.4 / (level + 1)) : level + 1),
  },
  protection: { key: 'protection', unit: 'percentDown', at: (level) => 4 * level },
  fire_protection: { key: 'fireProtection', unit: 'percentDown', at: (level) => 8 * level },
  blast_protection: { key: 'blastProtection', unit: 'percentDown', at: (level) => 8 * level },
  projectile_protection: {
    key: 'projectileProtection',
    unit: 'percentDown',
    at: (level) => 8 * level,
  },
  feather_falling: { key: 'fallProtection', unit: 'percentDown', at: (level) => 12 * level },
  // Each XP point picked up restores 2 durability, at its only level
  mending: { key: 'xpRepair', unit: 'plain', at: () => 2 },
};

// ============================================ PUBLIC API ============================================

/**
 * The item's enchantments as numbers, in its own order.
 * Enchantments without a clear number (Looting, Silk Touch, curses) are left out.
 *
 * @example enchantmentEffects([{ id: 'sharpness', level: 8 }], 'weapon');
 * // [{ key: 'damage', unit: 'plus', value: 4.5, maxLevel: 5, vanilla: 3, … }]
 */
export const enchantmentEffects = (
  enchantments: readonly TItemEnchantment[],
  kind: TItemKind,
): IEnchantmentEffect[] =>
  enchantments.flatMap((enchantment: TItemEnchantment): IEnchantmentEffect[] => {
    const formula: IFormula | undefined = FORMULAS[enchantment.id];

    if (!formula) return [];

    const max: number | undefined = ENCHANTMENT_MAX_LEVEL[enchantment.id];

    return [
      {
        id: enchantment.id,
        level: enchantment.level,
        key: formula.key,
        unit: formula.unit,
        value: formula.at(enchantment.level, kind),
        maxLevel: max ?? null,
        vanilla: max === undefined ? null : formula.at(max, kind),
      },
    ];
  });

/**
 * How much better than vanilla's best, in whole percent: 4.5 against 3 is 50.
 * 0 when equal or worse, and when there's nothing to compare with.
 */
export const percentAboveVanilla = (effect: IEnchantmentEffect): number =>
  effect.vanilla && effect.value > effect.vanilla
    ? Math.round((effect.value / effect.vanilla - 1) * 100)
    : 0;
