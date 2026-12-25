'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';

import { SectionLabel } from '../item-panel/item-panel.styles';
import { LoreSection } from '../item-lore/item-lore.styles';

import { MoreButton, QuoteMark, StoryBody, StoryRow, StoryText } from './lore-story.styles';

// ============================================ TYPES ============================================

interface ILoreStoryProps {
  // Paragraphs separated by a blank line
  story: string;
}

// ============================================ COMPONENT ============================================

/**
 * The item's story as a quote. Long stories stop after six lines; «More» shows only when
 * the text is really cut: that depends on the column's width, so it's measured.
 */
export const LoreStory = ({ story }: ILoreStoryProps) => {
  const t = useTranslations('itemPage.lore');
  const textId: string = useId();
  const textRef = useRef<HTMLParagraphElement>(null);

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isClamped, setIsClamped] = useState<boolean>(false);

  // ====== SIDE EFFECTS ======

  // Measured only while closed: open, the text is never cut
  useEffect(() => {
    const text: HTMLParagraphElement | null = textRef.current;

    if (!text || isOpen) return;

    const measure = (): void => setIsClamped(text.scrollHeight > text.clientHeight + 1);
    const observer: ResizeObserver = new ResizeObserver(measure);

    measure();
    observer.observe(text);

    return () => observer.disconnect();
  }, [story, isOpen]);

  // ====== VIEW ======

  const toggle = (isOpen || isClamped) && (
    <MoreButton
      type="button"
      aria-expanded={isOpen}
      aria-controls={textId}
      onClick={() => setIsOpen(!isOpen)}
    >
      {isOpen ? t('less') : t('more')}
    </MoreButton>
  );

  return (
    <LoreSection aria-labelledby={`${textId}-label`}>
      <SectionLabel id={`${textId}-label`}>{t('story')}</SectionLabel>

      <StoryRow>
        <QuoteMark aria-hidden>“</QuoteMark>
        <StoryBody>
          <StoryText id={textId} ref={textRef} data-open={isOpen} lang="ru">
            {story}
          </StoryText>
          {toggle}
        </StoryBody>
      </StoryRow>
    </LoreSection>
  );
};
