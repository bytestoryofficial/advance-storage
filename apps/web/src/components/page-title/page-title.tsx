'use client';

import { useFormatter } from 'next-intl';

import { entranceTransition, riseVariants, slotVariants } from '@/lib/motion/motion-variants';
import { usePageEntranceMotion } from '@/lib/motion/page-entrance';

import { useCountUp } from '@/hooks/use-count-up';

import { AccentWord, Count, Eyebrow, HeaderRoot, Title, Word, WordMask } from './page-title.styles';

// ============================================ TYPES ============================================

interface IPageTitleProps {
  // Small label above, e.g. "( 03 ) — Catalog".
  eyebrow: string;
  title: string;
  // Second word, in the accent colour.
  titleAccent: string;
  // The small number after the title; `null` while unknown (hidden).
  count: number | null;
}

// ============================================ COMPONENT ============================================

/**
 * A page's big title. Entrance (Motion, in the page's entrance mode): the eyebrow rises,
 * each word slides up out of its slot, the count rises and ticks up.
 */
export const PageTitle = ({ eyebrow, title, titleAccent, count }: IPageTitleProps) => {
  const format = useFormatter();
  const { isVisible, delayOf } = usePageEntranceMotion();
  const shown: number = useCountUp(count, isVisible, delayOf(3));

  const animateTo: string = isVisible ? 'visible' : 'hidden';

  const countElement = count !== null && (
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
        {eyebrow}
      </Eyebrow>

      <Title>
        <WordMask>
          <Word
            variants={slotVariants}
            initial="hidden"
            animate={animateTo}
            transition={entranceTransition(delayOf(1))}
          >
            {title}
          </Word>
        </WordMask>{' '}
        <WordMask>
          <AccentWord
            variants={slotVariants}
            initial="hidden"
            animate={animateTo}
            transition={entranceTransition(delayOf(2))}
          >
            {titleAccent}
          </AccentWord>
        </WordMask>
        {countElement}
      </Title>
    </HeaderRoot>
  );
};
