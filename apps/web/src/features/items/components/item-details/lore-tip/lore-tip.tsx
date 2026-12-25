'use client';

import { useId } from 'react';
import LightbulbOutlined from '@mui/icons-material/LightbulbOutlined';
import { useTranslations } from 'next-intl';

import { SectionLabel } from '../item-panel/item-panel.styles';
import { LoreSection } from '../item-lore/item-lore.styles';

import { TipRow } from './lore-tip.styles';

// ============================================ TYPES ============================================

interface ILoreTipProps {
  tip: string;
}

// ============================================ COMPONENT ============================================

/** The lore's `Совет:` line: how to use the item. */
export const LoreTip = ({ tip }: ILoreTipProps) => {
  const t = useTranslations('itemPage.lore');
  const labelId: string = useId();

  return (
    <LoreSection aria-labelledby={labelId}>
      <SectionLabel id={labelId}>{t('tip')}</SectionLabel>
      <TipRow lang="ru">
        <LightbulbOutlined aria-hidden />
        {tip}
      </TipRow>
    </LoreSection>
  );
};
