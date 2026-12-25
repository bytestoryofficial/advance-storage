import { describe, expect, it } from 'vitest';

import { enchantmentStatus } from '@advance-storage/shared/schemas/item-lore';

import { parseEnchantments, parseLore, parseLoreLines } from './parse-lore';

/** Lore as the dump has it: one text component per line. */
const lore = (...lines: string[]) => lines.map((text: string) => ({ text }));

describe('parseLore', () => {
  it('splits story and a named ability, keeping line breaks and dropping case and rarity', () => {
    const result = parseLore(
      lore(
        '',
        'Механическая перчатка, идеально',
        'сбалансированная для темпового боя.',
        '',
        'Способность: Железный хват',
        'Пока перчатка в руке, скорость атаки',
        'повышается на 15%.',
        '',
        'Предмет из кейса Безумный Шляпник',
        '',
        'Легендарный ┃┃ 0.833%',
      ),
    );

    expect(result).toEqual({
      story: 'Механическая перчатка, идеально\nсбалансированная для темпового боя.',
      abilities: [
        { name: 'Железный хват', text: 'Пока перчатка в руке, скорость атаки\nповышается на 15%.' },
      ],
      effects: [],
      effectsTrigger: null,
      tip: null,
    });
  });

  it('reads effects with their trigger, and the tip', () => {
    const result = parseLore(
      lore(
        'После победы над древним драконом',
        '',
        'Эффекты при использовании:',
        '• регенерация',
        '• ночное зрение',
        '',
        'Совет:',
        'Держи крылья в левой руке.',
      ),
    );

    expect(result?.effects).toEqual(['регенерация', 'ночное зрение']);
    expect(result?.effectsTrigger).toBe('use');
    expect(result?.tip).toBe('Держи крылья в левой руке.');
  });

  it('turns a «Способности:» list into unnamed abilities, keeping wrapped bullets together', () => {
    const result = parseLore(
      lore('Способности:', '• Снижает отбрасывание', 'при уроне', '• Второе'),
    );

    expect(result?.abilities).toEqual([
      { name: null, text: 'Снижает отбрасывание\nпри уроне' },
      { name: null, text: 'Второе' },
    ]);
  });

  it('drops plugin counters and keeps unknown headers in the story', () => {
    const result = parseLore(lore('Клинок.', 'Remaining uses: 1', '', 'Перезарядка: 10 секунд'));

    expect(result?.story).toBe('Клинок.\n\nПерезарядка: 10 секунд');
  });

  it('reads a bold line over text as a named ability', () => {
    const result = parseLore([
      { text: 'Охотник за головами', bold: true, color: 'gold' },
      { text: 'При использовании в Незере определяет бастион.' },
      { text: 'Также работает как Возвратный компас.' },
      { text: '' },
      { text: 'Одна жирная строка', bold: true },
    ]);

    expect(result?.abilities).toEqual([
      {
        name: 'Охотник за головами',
        text: 'При использовании в Незере определяет бастион.\nТакже работает как Возвратный компас.',
      },
    ]);
    // Alone it's not a heading, it stays in the story
    expect(result?.story).toBe('Одна жирная строка');
  });

  it('drops bars drawn with the server font', () => {
    const result = parseLore(lore('Заряд: §心§他§自|||||', 'Использует лом как топливо.'));

    expect(result?.story).toBe('Использует лом как топливо.');
  });

  it('is null when only the rarity line is left', () => {
    expect(parseLore(lore('', 'Тайное ┃┃ 1%'))).toBeNull();
    expect(parseLore(undefined)).toBeNull();
  });
});

describe('parseLoreLines', () => {
  it('keeps colours and the rarity line, turns blank lines into [] and drops counters', () => {
    const lines = parseLoreLines([
      { text: 'Клинок.', color: 'gray' },
      { text: '' },
      { text: 'Remaining uses: 1' },
      { text: 'Тайное ┃┃ 1%', color: '#F0524F' },
    ]);

    expect(lines).toHaveLength(3);
    expect(lines?.[0]?.[0]).toMatchObject({ text: 'Клинок.', color: '#AAAAAA' });
    expect(lines?.[1]).toEqual([]);
    expect(lines?.[2]?.[0]).toMatchObject({ text: 'Тайное ┃┃ 1%', color: '#F0524F' });
  });

  it('is null for missing or empty lore', () => {
    expect(parseLoreLines(undefined)).toBeNull();
    expect(parseLoreLines([{ text: '' }])).toBeNull();
  });
});

describe('parseEnchantments', () => {
  it('strips the namespace and keeps the order', () => {
    expect(parseEnchantments({ 'minecraft:sharpness': 5, 'minecraft:mending': 1 })).toEqual([
      { id: 'sharpness', level: 5 },
      { id: 'mending', level: 1 },
    ]);
  });

  it('is null without enchantments', () => {
    expect(parseEnchantments(undefined)).toBeNull();
    expect(parseEnchantments({})).toBeNull();
  });
});

describe('enchantmentStatus', () => {
  it('tells below, max and over max apart', () => {
    expect(enchantmentStatus({ id: 'sharpness', level: 4 })).toEqual({ kind: 'below', over: 0 });
    expect(enchantmentStatus({ id: 'sharpness', level: 5 })).toEqual({ kind: 'max', over: 0 });
    expect(enchantmentStatus({ id: 'protection', level: 6 })).toEqual({ kind: 'over', over: 2 });
  });

  it('counts an unknown enchantment as below max', () => {
    expect(enchantmentStatus({ id: 'lunge', level: 9 })).toEqual({ kind: 'below', over: 0 });
  });
});
