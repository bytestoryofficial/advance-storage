'use client';

import { styled } from '@mui/material/styles';
import type { ReactNode } from 'react';

import {
  PAGE_ENTRANCE_ATTRIBUTE,
  PageEntranceContext,
  usePageEntrance,
} from '@/lib/motion/page-entrance';

// ============================================ STYLES ============================================

const EntranceScope = styled('div')({ display: 'contents' });

// ============================================ TYPES ============================================

interface IAppTemplateProps {
  children: ReactNode;
}

// ============================================ COMPONENT ============================================

/**
 * Wraps every signed-in page. Unlike a layout, a template remounts on each navigation,
 * so each page decides its own entrance mode when it appears.
 */
const AppTemplate = ({ children }: IAppTemplateProps) => {
  const mode = usePageEntrance();

  return (
    <PageEntranceContext value={mode}>
      <EntranceScope {...{ [PAGE_ENTRANCE_ATTRIBUTE]: mode }}>{children}</EntranceScope>
    </PageEntranceContext>
  );
};

export default AppTemplate;
