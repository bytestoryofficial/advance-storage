import type {
  TEffectTrigger,
  TItemAbility,
  TItemEnchantment,
  TItemLore,
  TItemLoreLines,
} from '@advance-storage/shared/schemas/item-lore';
import type { TNameSegment } from '@advance-storage/shared/schemas/item-name';

import { flattenText, readNameStyle } from './parse-dump';
import type { TSnbt } from './snbt';

// ============================================ CONSTANTS ============================================

/** Plugin counters: they change per copy, so they're not part of the item. */
const COUNTER_LINE: RegExp = /^Remaining uses:/i;

/**
 * Lines that are data, not lore: shown elsewhere (case, rarity), plugin counters,
 * or bars drawn with the server's font (`§` glyphs, e.g. a compass's charge).
 * No `\b` after «кейса»: without the `u` flag it only knows Latin letters, so it never matches there.
 */
const DROPPED_LINE: RegExp = /┃┃|§|^Предмет из кейса(\s|$)|^Remaining uses:/i;

const ABILITY_NAMED: RegExp = /^Способность:\s*(.+)$/;
const ABILITIES_LIST: RegExp = /^Способности:\s*$/;
const EFFECTS: RegExp = /^Эффекты при (использовании|ношении):\s*$/;
const TIP: RegExp = /^Совет:\s*(.*)$/;
const BULLET: RegExp = /^[•·\-–]\s*/;

const TRIGGER_BY_WORD: Readonly<Record<string, TEffectTrigger>> = {
  использовании: 'use',
  ношении: 'wear',
};

const ENCHANTMENT_PREFIX: RegExp = /^minecraft:/;

// ============================================ TYPES ============================================

interface ILoreLine {
  text: string;
  // Every visible run is bold: a heading like «Охотник за головами»
  isHeading: boolean;
}

// ============================================ HELPERS ============================================

/** A lore line as plain text: no formatting, single spaces, trimmed. */
const plain = (line: TSnbt): string => flattenText(line).replace(/\s+/g, ' ').trim();

/** True when the line has text and all of it is bold. */
const isBoldLine = (line: TSnbt): boolean => {
  const visible: TNameSegment[] = (readNameStyle(line) ?? []).filter(
    (run: TNameSegment): boolean => run.text.trim() !== '',
  );

  return visible.length > 0 && visible.every((run: TNameSegment): boolean => run.bold === true);
};

/** The lore as plain lines, minus the ones that aren't lore. */
const toLines = (lore: TSnbt | undefined): ILoreLine[] =>
  (Array.isArray(lore) ? lore : [])
    .map((line: TSnbt): ILoreLine => ({ text: plain(line), isHeading: isBoldLine(line) }))
    .filter((line: ILoreLine): boolean => !DROPPED_LINE.test(line.text));

/** Splits lines into blocks at blank lines; empty blocks are skipped. */
const toBlocks = (lines: ILoreLine[]): ILoreLine[][] => {
  const blocks: ILoreLine[][] = [[]];

  for (const line of lines) {
    if (line.text) blocks.at(-1)?.push(line);
    else blocks.push([]);
  }

  return blocks.filter((block: ILoreLine[]): boolean => block.length > 0);
};

/** Lines kept as the game breaks them, so the page wraps the text the same way. */
const join = (lines: string[]): string => lines.filter(Boolean).join('\n').trim();

const textOf = (lines: ILoreLine[]): string[] => lines.map((line: ILoreLine) => line.text);

/**
 * Bullet lines as items. A line without a bullet continues the previous item:
 * the game wraps long bullets too.
 */
const toBullets = (lines: string[]): string[] => {
  const items: string[] = [];

  for (const line of lines) {
    if (BULLET.test(line) || items.length === 0) items.push(line.replace(BULLET, ''));
    else items[items.length - 1] += `\n${line}`;
  }

  return items.filter(Boolean);
};

// ============================================ PUBLIC API ============================================

/**
 * Splits a dump item's lore into story, abilities, effects and tip.
 * A block's first line decides what it is: a known header, or a bold line over more text
 * (a named ability like «Охотник за головами»). Anything else stays in the story,
 * so no text is lost. Line breaks are kept as in the game. `null` when nothing is left (e.g. only the rarity line).
 */
export const parseLore = (lore: TSnbt | undefined): TItemLore | null => {
  const story: string[] = [];
  const abilities: TItemAbility[] = [];
  let effects: string[] = [];
  let effectsTrigger: TEffectTrigger | null = null;
  let tip: string | null = null;

  for (const [head, ...tail] of toBlocks(toLines(lore))) {
    const first: string = head?.text ?? '';
    const rest: string[] = textOf(tail);

    const named: RegExpExecArray | null = ABILITY_NAMED.exec(first);
    const effect: RegExpExecArray | null = EFFECTS.exec(first);
    const tipMatch: RegExpExecArray | null = TIP.exec(first);

    if (named) {
      const text: string = join(rest);

      if (text) abilities.push({ name: named[1]?.trim() || null, text });
    } else if (ABILITIES_LIST.test(first)) {
      abilities.push(
        ...toBullets(rest).map((text: string): TItemAbility => ({ name: null, text })),
      );
    } else if (effect) {
      effects = toBullets(rest);
      effectsTrigger = TRIGGER_BY_WORD[effect[1] ?? ''] ?? null;
    } else if (tipMatch) {
      tip = join([tipMatch[1] ?? '', ...rest]) || null;
    } else if (head?.isHeading && rest.length > 0) {
      abilities.push({ name: first, text: join(rest) });
    } else {
      story.push(join([first, ...rest]));
    }
  }

  const result: TItemLore = {
    story: story.length > 0 ? story.join('\n\n') : null,
    abilities,
    effects,
    effectsTrigger: effects.length > 0 ? effectsTrigger : null,
    tip,
  };

  const isEmpty: boolean =
    !result.story && !result.tip && result.abilities.length === 0 && result.effects.length === 0;

  return isEmpty ? null : result;
};

/**
 * Every lore line with its colours, for the in-game tooltip. Plugin counters are left out;
 * the case and rarity lines stay, as the game shows them. `null` when there's no text at all.
 */
export const parseLoreLines = (lore: TSnbt | undefined): TItemLoreLines | null => {
  if (!Array.isArray(lore)) return null;

  const lines: TItemLoreLines = lore
    .filter((line: TSnbt): boolean => !COUNTER_LINE.test(plain(line)))
    .map((line: TSnbt) => readNameStyle(line) ?? []);

  return lines.some((line): boolean => line.length > 0) ? lines : null;
};

/**
 * `{"minecraft:sharpness": 5, "minecraft:mending": 1}` as `[{ id: 'sharpness', level: 5 }, …]`,
 * in the item's order. `null` when the item has none.
 */
export const parseEnchantments = (value: TSnbt | undefined): TItemEnchantment[] | null => {
  if (value === undefined || typeof value !== 'object' || Array.isArray(value)) return null;

  const enchantments: TItemEnchantment[] = Object.entries(value).flatMap(
    ([key, level]): TItemEnchantment[] =>
      typeof level === 'number' && level >= 1
        ? [{ id: key.replace(ENCHANTMENT_PREFIX, ''), level: Math.trunc(level) }]
        : [],
  );

  return enchantments.length > 0 ? enchantments : null;
};
