'use client';

import {
  Latch,
  LeftFace,
  Lid,
  LID_CLASS,
  LogoLink,
  Mark,
  RightFace,
  Wordmark,
  WORDMARK_CLASS,
  WordmarkLight,
} from './logo.styles';

// ============================================ TYPES ============================================

interface ILogoProps {
  // Where the logo links to. Default: `/`
  href?: string;
  // Rendered size of the mark in CSS pixels
  size?: number;
  // Hide label logo text. Default: shown
  markOnly?: boolean;
}

// ============================================ COMPONENT ============================================

export const Logo = ({ href = '/', size = 30, markOnly = false }: ILogoProps) => {
  const wordmark = !markOnly && (
    <Wordmark className={WORDMARK_CLASS} aria-hidden>
      advance<WordmarkLight> storage</WordmarkLight>
    </Wordmark>
  );

  return (
    <LogoLink href={href} aria-label="Advance Storage">
      <Mark width={size} height={size} viewBox="0 0 24 24" aria-hidden focusable="false">
        <Lid className={LID_CLASS} d="M12 1.2 20.66 6.2 12 11.2 3.34 6.2Z" />
        <LeftFace d="M3.34 8.6 12 13.6V23.6L3.34 18.6Z" />
        <RightFace d="M20.66 8.6 12 13.6V23.6L20.66 18.6Z" />
        <Latch d="M12 16.6 15.5 14.6" strokeWidth={1.6} strokeLinecap="round" fill="none" />
      </Mark>

      {wordmark}
    </LogoLink>
  );
};
