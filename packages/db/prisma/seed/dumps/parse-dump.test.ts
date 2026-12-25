import { describe, expect, it } from 'vitest';

import {
  kindFromBaseItem,
  parseDump,
  rarityFromName,
  readNameStyle,
  toDumpItem,
} from './parse-dump.js';
import { parseGiveCommand, parseSnbt, SnbtSyntaxError } from './snbt.js';

// ============================================ FIXTURES ============================================

/** A shortened real dump line: nested text components, a model, the rarity line. */
const COMPASS: string =
  '/give @s minecraft:recovery_compass[minecraft:custom_data={PublicBukkitValues: {"score:usage": 6, ' +
  '"executableitems:ei-id": "Lumi_Bastion_Compass"}}, minecraft:custom_name={extra: [{extra: [{color: "gold", ' +
  'text: "Бастионный Компас", bold: 1b}], text: ""}], text: ""}, minecraft:item_model="elypack:bastion_compass", ' +
  'minecraft:lore=[{text: "Охотник за головами"}, {text: ""}, {extra: [{extra: [{color: "#EB4B4B", text: "Тайное"}], ' +
  'text: ""}, {color: "#6C6C62", text: " ┃┃ "}, {extra: [{text: "1%"}], text: ""}], text: ""}], ' +
  'minecraft:max_stack_size=1]';

const RANK_KEY: string =
  '/give @s minecraft:tripwire_hook[minecraft:custom_data={AC.Crate: "privilegies", AMC.Reward: "KeyCrate"}, ' +
  'minecraft:custom_model_data={floats: [1017.0f]}, minecraft:custom_name={extra: [{text: "🔥 "}, ' +
  '{text: "Ключ от Рангового кейса"}, {text: "🔥"}], text: ""}, minecraft:lore=[{extra: [{text: "Элитный"}, ' +
  '{text: " ┃┃ "}, {text: "2.083%"}], text: ""}]]';

const CANDLE_KEY: string =
  '/give @s minecraft:purple_candle[minecraft:custom_data={PublicBukkitValues: ' +
  '{"excellentcrates:crate_key.id": "mythical1"}}, minecraft:custom_name={extra: [{text: "М"}, {text: "ист"}, ' +
  '{text: "ический ключ"}], text: ""}]';

// ============================================ SNBT ============================================

describe('parseSnbt', () => {
  it('reads compounds, lists, typed arrays, quoted keys and number suffixes', () => {
    expect(parseSnbt("{\"a:b\": 1b, c: [I; 1, 2], d: 'x\\'y', e: 2.5f, f: abc}")).toEqual({
      'a:b': 1,
      c: [1, 2],
      d: "x'y",
      e: 2.5,
      f: 'abc',
    });
  });

  it('rejects trailing input and unterminated strings', () => {
    expect(() => parseSnbt('{a: 1} x')).toThrow(SnbtSyntaxError);
    expect(() => parseSnbt('"open')).toThrow(SnbtSyntaxError);
  });
});

describe('parseGiveCommand', () => {
  it('splits the item id and components', () => {
    const { itemId, components } = parseGiveCommand(
      '/give @s minecraft:stick[minecraft:max_stack_size=1] 3',
    );

    expect(itemId).toBe('minecraft:stick');
    expect(components).toEqual({ 'minecraft:max_stack_size': 1 });
  });

  it('accepts an item without components', () => {
    expect(parseGiveCommand('give Steve minecraft:dirt')).toEqual({
      itemId: 'minecraft:dirt',
      components: {},
    });
  });

  it('rejects anything that is not a /give command', () => {
    expect(() => parseGiveCommand('/summon zombie')).toThrow('Not a /give command');
  });
});

// ============================================ DUMP ITEMS ============================================

describe('toDumpItem', () => {
  it('reads an ExecutableItems item: id, name, model, rarity and chance', () => {
    expect(toDumpItem(parseGiveCommand(COMPASS))).toEqual({
      ref: 'ei:Lumi_Bastion_Compass',
      eiId: 'Lumi_Bastion_Compass',
      nameRu: 'Бастионный Компас',
      // Covered in detail by the readNameStyle tests below
      nameStyle: expect.any(Array) as unknown,
      baseItem: 'minecraft:recovery_compass',
      kind: 'tool',
      rarity: 'secret',
      model: 'elypack:bastion_compass',
      dropChanceBp: 100,
      lore: {
        story: 'Охотник за головами',
        abilities: [],
        effects: [],
        effectsTrigger: null,
        tip: null,
      },
      // Covered in detail by the parse-lore tests
      loreLines: expect.any(Array) as unknown,
      enchantments: null,
    });
  });

  it('reads a crate key with a custom-model-data model and strips emoji from its name', () => {
    expect(toDumpItem(parseGiveCommand(RANK_KEY))).toMatchObject({
      ref: 'crate:ac:privilegies',
      eiId: null,
      nameRu: 'Ключ от Рангового кейса',
      kind: 'key',
      rarity: 'elite',
      model: 'minecraft:tripwire_hook#1017',
      dropChanceBp: 208,
    });
  });

  it('joins a name split into one component per letter, and has no model or rarity without them', () => {
    expect(toDumpItem(parseGiveCommand(CANDLE_KEY))).toMatchObject({
      ref: 'crate:excellentcrates:mythical1',
      nameRu: 'Мистический ключ',
      kind: 'key',
      model: null,
      rarity: 'unknown',
      dropChanceBp: null,
    });
  });
});

describe('parseDump', () => {
  it('keeps case order, skips blank lines and names the failing line', () => {
    expect(parseDump(`${COMPASS}\n\n${RANK_KEY}\r\n`).map((item) => item.ref)).toEqual([
      'ei:Lumi_Bastion_Compass',
      'crate:ac:privilegies',
    ]);
    expect(() => parseDump(`${COMPASS}\n/give @s minecraft:stick[broken`)).toThrow('Dump line 2');
  });
});

describe('rarityFromName / kindFromBaseItem', () => {
  it('maps both grammatical genders and unknown names', () => {
    expect(rarityFromName('Эпический')).toBe('epic');
    expect(rarityFromName('Эпическое')).toBe('epic');
    expect(rarityFromName('Необычное')).toBe('uncommon');
    expect(rarityFromName('Обычный')).toBe('common');
    expect(rarityFromName('Легендарное')).toBe('legendary');
    expect(rarityFromName('Странное')).toBe('unknown');
  });

  it('guesses kinds from vanilla ids', () => {
    expect(kindFromBaseItem('minecraft:netherite_sword')).toBe('weapon');
    expect(kindFromBaseItem('minecraft:iron_shovel')).toBe('tool');
    expect(kindFromBaseItem('diamond_boots')).toBe('armor');
    expect(kindFromBaseItem('minecraft:grass_block')).toBe('other');
  });
});

describe('readNameStyle', () => {
  /** The name style of one dump line, and its plain text joined back. */
  const styleOf = (line: string) => toDumpItem(parseGiveCommand(line)).nameStyle;
  const textOf = (line: string): string =>
    (styleOf(line) ?? []).map((segment) => segment.text).join('');

  it('turns named colours into hex and keeps the inherited bold', () => {
    expect(styleOf(COMPASS)).toEqual([
      {
        text: 'Бастионный Компас',
        color: '#FFAA00',
        bold: true,
        italic: false,
        underlined: false,
        strikethrough: false,
      },
    ]);
  });

  it('cleans the text exactly like nameRu: no emoji, single spaces, trimmed', () => {
    const item = toDumpItem(parseGiveCommand(RANK_KEY));

    expect(textOf(RANK_KEY)).toBe(item.nameRu);
    expect(textOf(CANDLE_KEY)).toBe('Мистический ключ');
  });

  it('merges neighbours in one style and keeps a gradient letter by letter', () => {
    expect(styleOf(CANDLE_KEY)).toHaveLength(1);

    const gradient = readNameStyle({
      extra: [
        { color: '#D84848', text: 'Т' },
        { color: '#D94F4E', text: 'о' },
        { color: '#D94F4E', text: 'п' },
      ],
      text: '',
    });

    expect(gradient?.map((segment) => [segment.text, segment.color])).toEqual([
      ['Т', '#D84848'],
      ['оп', '#D94F4E'],
    ]);
  });

  it('lets a child override its parent and inherit the rest', () => {
    const style = readNameStyle({
      color: 'gold',
      bold: 1,
      extra: [{ text: 'a' }, { color: 'red', bold: 0, text: 'b' }],
      text: '',
    });

    expect(style?.map((segment) => [segment.text, segment.color, segment.bold])).toEqual([
      ['a', '#FFAA00', true],
      ['b', '#FF5555', false],
    ]);
  });

  it('is null without a custom name', () => {
    expect(readNameStyle(undefined)).toBeNull();
    expect(readNameStyle({ text: '🔥 ' })).toBeNull();
  });
});
