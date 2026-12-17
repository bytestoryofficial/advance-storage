'use client';

import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import Button from '@mui/material/Button';
import Link from 'next/link';

import { Actions } from './not-found-actions.styles';

// ============================================ TYPES ============================================

interface INotFoundActionsProps {
  /** Already translated button text: the server page passes it in. */
  label: string;
  /** Where the button goes. */
  href: string;
}

// ============================================ COMPONENT ============================================

/**
 * The 404 page's button row, rising in after the title.
 *
 * A client component on purpose: Emotion's `styled` and `keyframes` read React context,
 * which only exists on the client side of the tree. The page itself stays a server
 * component and only passes plain strings across the boundary.
 */
export const NotFoundActions = ({ label, href }: INotFoundActionsProps) => (
  <Actions>
    <Button component={Link} href={href} variant="pill" endIcon={<ArrowForwardRounded />}>
      {label}
    </Button>
  </Actions>
);
