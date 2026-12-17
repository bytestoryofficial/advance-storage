'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { useFormatter, useTranslations } from 'next-intl';

import { entranceTransition, riseVariants, slotVariants } from '@/lib/motion/motion-variants';
import { usePageEntranceMotion } from '@/lib/motion/page-entrance';

import { useCountUp } from '@/hooks/use-count-up';

import type { IItemFilters } from '../../items.types';
import { itemQueries } from '../../items.queries';

import {
  AccentWord,
  Count,
  Eyebrow,
  HeaderRoot,
  Title,
  Word,
  WordMask,
} from './catalog-header.styles';

// ============================================ TYPES ============================================

interface ICatalogHeaderProps {
  filters: IItemFilters;
}

// ============================================ COMPONENT ============================================

/**
 * "( 03 ) — Catalog / All items" with the number of matching items.
 *
 * Entrance (Motion): the eyebrow rises, each word slides up out of its slot, then the count
 * rises and ticks up to the total. Reads the same query entry as the grid: no extra request.
 */
export const CatalogHeader = ({ filters }: ICatalogHeaderProps) => {
  const t = useTranslations('catalog');
  const format = useFormatter();
  const { data } = useInfiniteQuery(itemQueries.list(filters));
  const { isVisible, delayOf } = usePageEntranceMotion();

  const total: number | null = data?.pages[0]?.total ?? null;
  const shown: number = useCountUp(total, isVisible, delayOf(3));

  const animateTo: string = isVisible ? 'visible' : 'hidden';

  const count = total !== null && (
    <Count
      variants={riseVariants}
      initial="hidden"
      animate={animateTo}
      transition={entranceTransition(delayOf(3))}
    >
      {format.number(shown)}
    </Count>
  );

  return (
    <HeaderRoot>
      <Eyebrow
        variants={riseVariants}
        initial="hidden"
        animate={animateTo}
        transition={entranceTransition(delayOf(0))}
      >
        {t('eyebrow')}
      </Eyebrow>

      <Title>
        <WordMask>
          <Word
            variants={slotVariants}
            initial="hidden"
            animate={animateTo}
            transition={entranceTransition(delayOf(1))}
          >
            {t('title')}
          </Word>
        </WordMask>{' '}
        <WordMask>
          <AccentWord
            variants={slotVariants}
            initial="hidden"
            animate={animateTo}
            transition={entranceTransition(delayOf(2))}
          >
            {t('titleAccent')}
          </AccentWord>
        </WordMask>
        {count}
      </Title>
    </HeaderRoot>
  );
};
