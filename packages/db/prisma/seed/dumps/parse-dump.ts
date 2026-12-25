import type { TNameSegment, TNameStyle } from '@advance-storage/shared/schemas/item-name';
import type {
  TItemEnchantment,
  TItemLore,
  TItemLoreLines,
} from '@advance-storage/shared/schemas/item-lore';

import type { TItemKind, TItemRarity } from '../contract';

import { parseGiveCommand, type IGiveCommand, type ISnbtCompound, type TSnbt } from './snbt';
import { parseEnchantments, parseLore, parseLoreLines } from './parse-lore';

// ============================================ TYPES ============================================

/** One item of a case, read from its in-game `/give` dump. */
export interface IDumpItem {
  /** Stable identity, stored as an alias: `ei:<id>`, `crate:<plugin>:<id>` or `vanilla:…`. */
  ref: string;
  eiId: string | null;
  nameRu: string;
  /** The same name with its colours, or `null` for items without a custom name. */
  nameStyle: TNameStyle | null;
  baseItem: string;
  kind: TItemKind;
  rarity: TItemRarity;
  /** The pack model this item uses, in asset-alias form: `elypack:x` or `minecraft:x#1017`. */
  model: string | null;
  /** Drop chance in basis points (1% = 100), from the lore's `Редкое ┃┃ 1.25%` line. */
  dropChanceBp: number | null;
  /** Story, abilities, effects and tip; `null` when the lore has none. */
  lore: TItemLore | null;
  /** The lore line by line with its colours, for the in-game tooltip. */
  loreLines: TItemLoreLines | null;
  enchantments: TItemEnchantment[] | null;
}

// ============================================ CONSTANTS ============================================

/** Russian rarity names by stem, so both `Эпический` and `Эпическое` match. */
const RARITY_BY_STEM: readonly (readonly [string, TItemRarity])[] = [
  ['призмат', 'prismatic'],
  ['легендар', 'legendary'],
  ['тайн', 'secret'],
  ['эпич', 'epic'],
  ['элит', 'elite'],
  ['необычн', 'uncommon'],
  ['обычн', 'common'],
  ['редк', 'rare'],
  ['неизвест', 'unknown'],
];

/** The lore's last line: `Тайное ┃┃ 1%`. */
const RARITY_LINE: RegExp = /^(\S+)\s*┃┃\s*([\d.]+)%$/;

/** Emoji and their joiners, used as decoration in names (`🔥 Ключ…🔥`). */
const DECORATION: RegExp = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu;

/** Minecraft's 16 named text colours, as the game draws them. */
const NAMED_COLORS: Readonly<Record<string, string>> = {
  black: '#000000',
  dark_blue: '#0000AA',
  dark_green: '#00AA00',
  dark_aqua: '#00AAAA',
  dark_red: '#AA0000',
  dark_purple: '#AA00AA',
  gold: '#FFAA00',
  gray: '#AAAAAA',
  dark_gray: '#555555',
  blue: '#5555FF',
  green: '#55FF55',
  aqua: '#55FFFF',
  red: '#FF5555',
  light_purple: '#FF55FF',
  yellow: '#FFFF55',
  white: '#FFFFFF',
};

const EI_ID_KEY: string = 'executableitems:ei-id';
const VOUCHER_EI_ID: RegExp = /(^|_)blocks_\d+$/;
const EXCELLENT_CRATES_KEY: string = 'excellentcrates:crate_key.id';
const ADVANCED_CRATES_KEY: string = 'AC.Crate';

// ============================================ HELPERS ============================================

const asCompound = (value: TSnbt | undefined): ISnbtCompound | null =>
  value !== null && typeof value === 'object' && !Array.isArray(value) ? value : null;

const asString = (value: TSnbt | undefined): string | null =>
  typeof value === 'string' && value.length > 0 ? value : null;

/**
 * The plain text of a chat component: its `text` followed by all `extra` children, recursively.
 * Formatting (colour, bold…) is dropped.
 */
export const flattenText = (node: TSnbt | undefined): string => {
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(flattenText).join('');

  const compound: ISnbtCompound | null = asCompound(node);

  return compound ? flattenText(compound.text) + flattenText(compound.extra) : '';
};

// ============================================ NAME STYLE ============================================

type TTextStyle = Omit<TNameSegment, 'text'>;

const PLAIN_STYLE: TTextStyle = {
  color: null,
  bold: false,
  italic: false,
  underlined: false,
  strikethrough: false,
};

/** `#8fdcff` and `gold` as `#8FDCFF` and `#FFAA00`; anything else as `null`. */
const toHexColor = (value: TSnbt | undefined): string | null => {
  const color: string | null = asString(value);

  if (!color) return null;
  if (/^#[0-9a-f]{6}$/i.test(color)) return color.toUpperCase();

  return NAMED_COLORS[color] ?? null;
};

/** A format flag (`bold: 1b`), or the parent's value when the component doesn't set it. */
const readFlag = (value: TSnbt | undefined, inherited: boolean): boolean =>
  value === undefined ? inherited : value === 1 || value === true;

/** Every text run of a chat component in order, each with the style it inherits from its parents. */
const collectSegments = (node: TSnbt | undefined, parent: TTextStyle): TNameSegment[] => {
  if (typeof node === 'string') return node ? [{ text: node, ...parent }] : [];
  if (Array.isArray(node)) return node.flatMap((child: TSnbt) => collectSegments(child, parent));

  const compound: ISnbtCompound | null = asCompound(node);

  if (!compound) return [];

  const style: TTextStyle = {
    color: toHexColor(compound.color) ?? parent.color,
    bold: readFlag(compound.bold, parent.bold),
    italic: readFlag(compound.italic, parent.italic),
    underlined: readFlag(compound.underlined, parent.underlined),
    strikethrough: readFlag(compound.strikethrough, parent.strikethrough),
  };

  return [...collectSegments(compound.text, style), ...collectSegments(compound.extra, style)];
};

const sameStyle = (a: TTextStyle, b: TTextStyle): boolean =>
  a.color === b.color &&
  a.bold === b.bold &&
  a.italic === b.italic &&
  a.underlined === b.underlined &&
  a.strikethrough === b.strikethrough;

/**
 * A custom name with its colours, cleaned like `nameRu` (no emoji, single spaces, trimmed),
 * so its text always equals `nameRu`. Neighbours in one style are merged: a gradient keeps
 * one segment per letter, a one-colour name becomes a single segment.
 */
export const readNameStyle = (node: TSnbt | undefined): TNameStyle | null => {
  const segments: TNameSegment[] = [];

  for (const segment of collectSegments(node, PLAIN_STYLE)) {
    const previous: TNameSegment | undefined = segments.at(-1);
    let text: string = segment.text.replace(DECORATION, '').replace(/\s+/g, ' ');

    // One space across a segment border, and none at the very start
    if (!previous || previous.text.endsWith(' ')) text = text.trimStart();
    if (!text) continue;

    if (previous && sameStyle(previous, segment)) previous.text += text;
    else segments.push({ ...segment, text });
  }

  const last: TNameSegment | undefined = segments.at(-1);

  if (last) last.text = last.text.trimEnd();
  if (last && !last.text) segments.pop();

  return segments.length > 0 ? segments : null;
};

/** Lower case, `ё` -> `е`, single spaces: the form names are compared in. */
export const normalizeName = (name: string): string =>
  name.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();

/** A server rarity name (`Тайное`, `Эпический`…) as an enum value; unknown names -> `unknown`. */
export const rarityFromName = (name: string): TItemRarity => {
  const lower: string = name.toLowerCase();
  const match = RARITY_BY_STEM.find(([stem]) => lower.startsWith(stem));

  return match ? match[1] : 'unknown';
};

/** Guesses the kind from the vanilla base item, e.g. `iron_shovel` -> `tool`. */
export const kindFromBaseItem = (baseItem: string): TItemKind => {
  const id: string = baseItem.replace(/^minecraft:/, '');

  if (/_(sword|axe)$|^(trident|bow|crossbow|mace)$/.test(id)) return 'weapon';
  if (
    /_(pickaxe|shovel|hoe)$|^(shears|fishing_rod|compass|recovery_compass|brush|spyglass)$/.test(id)
  )
    return 'tool';
  if (/_(helmet|chestplate|leggings|boots)$/.test(id)) return 'armor';
  if (id === 'shield') return 'shield';

  if (id === 'flint_and_steel') return 'tool';
  if (/_horse_armor$/.test(id)) return 'armor';

  return 'other';
};

/** The first `custom_model_data` float, e.g. `{floats: [1017.0f]}` -> `1017`. */
const readCustomModelData = (components: ISnbtCompound): number | null => {
  const floats: TSnbt | undefined = asCompound(components['minecraft:custom_model_data'])?.floats;
  const first: TSnbt | undefined = Array.isArray(floats) ? floats[0] : undefined;

  return typeof first === 'number' ? Math.trunc(first) : null;
};

/** `crate:<plugin>:<key id>` for a crate key, or `null` for anything else. */
const readCrateRef = (customData: ISnbtCompound | null): string | null => {
  const bukkit: ISnbtCompound | null = asCompound(customData?.PublicBukkitValues);
  const excellent: string | null = asString(bukkit?.[EXCELLENT_CRATES_KEY]);

  if (excellent) return `crate:excellentcrates:${excellent}`;

  const advanced: string | null = asString(customData?.[ADVANCED_CRATES_KEY]);

  return advanced ? `crate:ac:${advanced}` : null;
};

/** Rarity and chance from the lore line that has the `┃┃` separator (the last one wins). */
const readRarityLine = (
  lore: TSnbt | undefined,
): { rarity: TItemRarity; dropChanceBp: number | null } => {
  const lines: string[] = Array.isArray(lore) ? lore.map((line) => flattenText(line).trim()) : [];

  for (const line of [...lines].reverse()) {
    const match: RegExpExecArray | null = RARITY_LINE.exec(line);

    if (match) {
      const [, name = '', chance = ''] = match;

      return { rarity: rarityFromName(name), dropChanceBp: Math.round(Number(chance) * 100) };
    }
  }

  return { rarity: 'unknown', dropChanceBp: null };
};

// ============================================ PUBLIC API ============================================

/** Turns one parsed `/give` command into a catalog item. */
export const toDumpItem = ({ itemId, components }: IGiveCommand): IDumpItem => {
  const customData: ISnbtCompound | null = asCompound(components['minecraft:custom_data']);
  const bukkit: ISnbtCompound | null = asCompound(customData?.PublicBukkitValues);

  const eiId: string | null = asString(bukkit?.[EI_ID_KEY]);
  const crateRef: string | null = readCrateRef(customData);
  const nameRu: string = flattenText(components['minecraft:custom_name'])
    .replace(DECORATION, '')
    .replace(/\s+/g, ' ')
    .trim();

  const customModelData: number | null = readCustomModelData(components);
  const itemModel: string | null = asString(components['minecraft:item_model']);
  const model: string | null =
    itemModel ?? (customModelData !== null ? `${itemId}#${customModelData}` : null);

  const ref: string = eiId
    ? `ei:${eiId}`
    : (crateRef ?? `vanilla:${itemId}#${customModelData ?? 0}:${normalizeName(nameRu)}`);

  return {
    ref,
    eiId,
    nameRu,
    nameStyle: readNameStyle(components['minecraft:custom_name']),
    baseItem: itemId,
    kind: crateRef
      ? 'key'
      : eiId && VOUCHER_EI_ID.test(eiId)
        ? 'voucher'
        : kindFromBaseItem(itemId),
    model,
    ...readRarityLine(components['minecraft:lore']),
    lore: parseLore(components['minecraft:lore']),
    loreLines: parseLoreLines(components['minecraft:lore']),
    enchantments: parseEnchantments(components['minecraft:enchantments']),
  };
};

/**
 * Parses a dump file: one `/give` command per line, blank lines ignored, in case order.
 *
 * @throws {Error} With the line number, if a line can't be parsed.
 */
export const parseDump = (text: string): IDumpItem[] =>
  text.split(/\r?\n/).flatMap((line: string, index: number): IDumpItem[] => {
    if (!line.trim()) return [];

    try {
      return [toDumpItem(parseGiveCommand(line))];
    } catch (error: unknown) {
      const reason: string = error instanceof Error ? error.message : String(error);

      throw new Error(`Dump line ${index + 1}: ${reason}`, { cause: error });
    }
  });
