import { z } from 'zod';

import { nameSegmentSchema } from './item-name';

// ============================================ LORE ============================================

/** One ability: `Способность: <name>` + text, or one bullet of `Способности:` (no name). */
export const itemAbilitySchema = z.object({
  name: z.string().min(1).nullable(),
  text: z.string().min(1),
});

/** When the effects apply: in hand (`при использовании`) or worn (`при ношении`). */
export const EFFECT_TRIGGERS = ['use', 'wear'] as const;

/**
 * An item's lore, split into sections. Stored as JSONB on `item.lore`;
 * the API checks it with this schema before sending it.
 */
export const itemLoreSchema = z.object({
  /** Paragraphs, separated by a blank line. */
  story: z.string().min(1).nullable(),
  abilities: z.array(itemAbilitySchema),
  effects: z.array(z.string().min(1)),
  effectsTrigger: z.enum(EFFECT_TRIGGERS).nullable(),
  tip: z.string().min(1).nullable(),
});

/**
 * The lore line by line with its in-game colours, for the tooltip. Stored on `item.lore_lines`.
 * A blank line is an empty array; the case and rarity lines are kept, the tooltip shows them.
 */
export const itemLoreLinesSchema = z.array(z.array(nameSegmentSchema));

// ============================================ ENCHANTMENTS ============================================

/** `minecraft:sharpness` level 5 -> `{ id: 'sharpness', level: 5 }`. Order as on the item. */
export const itemEnchantmentSchema = z.object({
  id: z.string().regex(/^[a-z0-9_]+$/),
  level: z.number().int().min(1).max(255),
});

export const itemEnchantmentsSchema = z.array(itemEnchantmentSchema);

/**
 * Highest level vanilla Minecraft gives each enchantment; above it = "over max".
 * An id missing here (newer versions, plugins) counts as below max.
 */
export const ENCHANTMENT_MAX_LEVEL: Readonly<Record<string, number>> = {
  sharpness: 5,
  smite: 5,
  bane_of_arthropods: 5,
  knockback: 2,
  fire_aspect: 2,
  looting: 3,
  sweeping_edge: 3,
  breach: 4,
  density: 5,
  wind_burst: 3,
  power: 5,
  punch: 2,
  flame: 1,
  infinity: 1,
  quick_charge: 3,
  multishot: 1,
  piercing: 4,
  impaling: 5,
  loyalty: 3,
  riptide: 3,
  channeling: 1,
  efficiency: 5,
  fortune: 3,
  silk_touch: 1,
  luck_of_the_sea: 3,
  lure: 3,
  protection: 4,
  fire_protection: 4,
  blast_protection: 4,
  projectile_protection: 4,
  thorns: 3,
  respiration: 3,
  aqua_affinity: 1,
  feather_falling: 4,
  depth_strider: 3,
  frost_walker: 2,
  soul_speed: 3,
  swift_sneak: 3,
  unbreaking: 3,
  mending: 1,
  vanishing_curse: 1,
  binding_curse: 1,
};

// ============================================ TYPES ============================================

export type TItemAbility = z.infer<typeof itemAbilitySchema>;
export type TItemLore = z.infer<typeof itemLoreSchema>;
export type TEffectTrigger = (typeof EFFECT_TRIGGERS)[number];
export type TItemLoreLines = z.infer<typeof itemLoreLinesSchema>;
export type TItemEnchantment = z.infer<typeof itemEnchantmentSchema>;

export interface IEnchantmentStatus {
  kind: 'over' | 'max' | 'below';
  over: number;
}

// ============================================ HELPERS ============================================

/** `+N over max`, `max`, or below max, against `ENCHANTMENT_MAX_LEVEL`. */
export const enchantmentStatus = (enchantment: TItemEnchantment): IEnchantmentStatus => {
  const max: number | undefined = ENCHANTMENT_MAX_LEVEL[enchantment.id];

  if (max === undefined || enchantment.level < max) return { kind: 'below', over: 0 };
  if (enchantment.level === max) return { kind: 'max', over: 0 };

  return { kind: 'over', over: enchantment.level - max };
};
