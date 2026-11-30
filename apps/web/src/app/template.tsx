'use client';

import type { ReactNode } from 'react';
import * as m from 'motion/react-m';

interface ITemplateProps {
  children: ReactNode;
}

/**
 *  Animation runs on each page change.
 */
const Template = ({ children }: ITemplateProps) => (
  <m.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.2, ease: 'easeOut' }}
  >
    {children}
  </m.div>
);

export default Template;
