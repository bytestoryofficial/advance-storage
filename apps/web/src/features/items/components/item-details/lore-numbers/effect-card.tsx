'use client';

import type { CSSProperties } from 'react';
import { useFormatter, useTranslations } from 'next-intl';

import { toRoman } from '../item-lore/lore.constants';

import {
  percentAboveVanilla,
  type IEnchantmentEffect,
  type TEffectUnit,
} from './enchantment-effects';
import {
  BarLabel,
  Bars,
  BarValue,
  BigValue,
  Card,
  Explain,
  Fill,
  Head,
  Tag,
  Tags,
  Title,
  Titles,
  Track,
} from './lore-numbers.styles';

// ============================================ TYPES ============================================

interface IEffectCardProps {
  effect: IEnchantmentEffect;
  // The enchantment's name, already in the page's language
  name: string;
}

// ============================================ HELPERS ============================================

const PREFIX: Readonly<Record<TEffectUnit, string>> = {
  plus: '+',
  percentUp: '+',
  percentDown: '−',
  times: '×',
  plain: '',
};

const SUFFIX: Readonly<Record<TEffectUnit, string>> = {
  plus: '',
  percentUp: '%',
  percentDown: '%',
  times: '',
  plain: '',
};

/** A bar's width on a scale where the bigger of the two numbers is full. */
const fill = (value: number, scale: number): CSSProperties =>
  ({ '--fill': `${scale > 0 ? (value / scale) * 100 : 0}%` }) as CSSProperties;

// ============================================ COMPONENT ============================================

/**
 * One enchantment in plain words: what it changes and by how much,
 * a sentence that says it, and two bars against vanilla's best level.
 */
export const EffectCard = ({ effect, name }: IEffectCardProps) => {
  const t = useTranslations('itemPage.lore.numbers');
  const format = useFormatter();

  const percent: number = percentAboveVanilla(effect);
  const isAbove: boolean = percent > 0;
  const isAtMax: boolean = effect.maxLevel !== null && effect.level === effect.maxLevel;
  // Mending is the same at every level, so there's nothing to compare
  const hasBars: boolean = effect.vanilla !== null && effect.unit !== 'plain' && !isAtMax;

  // Locale-aware: «4.5» in English, «4,5» in Russian
  const amount = (value: number): string => format.number(value, { maximumFractionDigits: 2 });
  const write = (value: number): string =>
    `${PREFIX[effect.unit]}${amount(value)}${SUFFIX[effect.unit]}`;

  // ====== VIEW ======

  const compareTag = isAbove ? (
    <Tag data-tone="gold">{t('stronger', { percent })}</Tag>
  ) : (
    isAtMax && <Tag>{t('atMax')}</Tag>
  );

  const scale: number = Math.max(effect.value, effect.vanilla ?? 0);

  const bars = hasBars && effect.vanilla !== null && effect.maxLevel !== null && (
    <Bars aria-hidden>
      <BarLabel>{t('thisItem')}</BarLabel>
      <Track>
        <Fill data-tone={isAbove ? 'gold' : 'item'} style={fill(effect.value, scale)} />
      </Track>
      <BarValue>{write(effect.value)}</BarValue>

      <BarLabel>{t('vanillaMax', { level: toRoman(effect.maxLevel) })}</BarLabel>
      <Track>
        <Fill style={fill(effect.vanilla, scale)} />
      </Track>
      <BarValue>{write(effect.vanilla)}</BarValue>
    </Bars>
  );

  return (
    <Card data-above={isAbove}>
      <Head>
        <Titles>
          <Title>{t(`effect.${effect.key}`)}</Title>
          <Tags>
            <Tag>
              {name} {toRoman(effect.level)}
            </Tag>
            {compareTag}
          </Tags>
        </Titles>

        <BigValue data-above={isAbove}>{write(effect.value)}</BigValue>
      </Head>

      <Explain>{t(`explain.${effect.key}`, { amount: amount(effect.value) })}</Explain>
      {bars}
    </Card>
  );
};
