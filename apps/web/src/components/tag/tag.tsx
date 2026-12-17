'use client';

import type { ReactNode } from 'react';

import { TagRoot } from './tag.styles';

// ============================================ TYPES ============================================

/** accent: the brand yellow (roles, highlights). neutral: quiet grey (secondary labels). */
export type TTagTone = 'accent' | 'neutral';

interface ITagProps {
  children: ReactNode;
  tone?: TTagTone;
}

// ============================================ COMPONENT ============================================

/**
 * A static label: a role, a status, later an item's rarity.
 * Not clickable, so it's a plain `<span>`, not a button or a MUI Chip.
 */
export const Tag = ({ children, tone = 'neutral' }: ITagProps) => (
  <TagRoot data-tone={tone}>{children}</TagRoot>
);
