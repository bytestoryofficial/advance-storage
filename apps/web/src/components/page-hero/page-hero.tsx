'use client';

import {
  Eyebrow,
  Hero,
  HeroNumber,
  HeroSubtitle,
  HeroTitle,
  TitleAccent,
  TitleLine,
} from './page-hero.styles';

// ============================================ TYPES ============================================

interface IPageHeroProps {
  /** Small label above the title, e.g. "( 01 ) — Sign in". */
  eyebrow: string;
  /** First title line. */
  title: string;
  /** Second title line, in the accent colour. */
  titleAccent: string;
  /** One sentence under the title. */
  subtitle: string;
  /** Optional huge outlined text behind the title, e.g. "404". Decorative: hidden from screen readers. */
  number?: string;
}

// ============================================ COMPONENT ============================================

/**
 * The big two-line page title with its eyebrow and subtitle, animated in on load (CSS only,
 * so it works before JavaScript loads). Shared by the sign-in, registration and 404 pages.
 *
 * The title is one `<h1>`: screen readers read it as one heading, even though it's drawn
 * as two separately animated lines.
 */
export const PageHero = ({ eyebrow, title, titleAccent, subtitle, number }: IPageHeroProps) => {
  const decoration = number && <HeroNumber aria-hidden>{number}</HeroNumber>;

  return (
    <Hero>
      {decoration}
      <Eyebrow>{eyebrow}</Eyebrow>
      <HeroTitle>
        <TitleLine>
          <span>{title}</span>
        </TitleLine>
        <TitleLine>
          <TitleAccent>{titleAccent}</TitleAccent>
        </TitleLine>
      </HeroTitle>
      <HeroSubtitle>{subtitle}</HeroSubtitle>
    </Hero>
  );
};
