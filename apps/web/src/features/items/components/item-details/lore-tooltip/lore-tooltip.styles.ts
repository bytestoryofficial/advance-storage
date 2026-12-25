import { styled } from '@mui/material/styles';

// ============================================ CONSTANTS ============================================

/** Minecraft's tooltip: near-black purple, a violet frame. */
const TOOLTIP_BG: string = '#100010';
const TOOLTIP_FRAME: string = '#3B1A80';

/** Lore text without its own colour: the game's grey. */
const DEFAULT_LINE_COLOR: string = '#AAAAAA';

// ============================================ TOOLTIP ============================================

/** Dark in both themes, as in the game. */
export const Tooltip = styled('div')(({ theme }) => ({
  padding: theme.spacing(1.5, 1.75),
  borderRadius: 6,
  border: `2px solid ${TOOLTIP_FRAME}`,
  backgroundColor: TOOLTIP_BG,
  fontSize: 13,
  lineHeight: 1.5,
  overflowWrap: 'break-word',
  // The game's hard text shadow
  textShadow: '2px 2px 0 rgb(0 0 0 / 0.6)',
}));

export const Title = styled('p')({
  margin: '0 0 2px',
  fontWeight: 700,
  color: '#FFFFFF',
});

/** One lore line; a blank line keeps its height. */
export const Line = styled('p')({
  minHeight: '1.5em',
  margin: 0,
  color: DEFAULT_LINE_COLOR,
});

/** A coloured run inside a line, styled by its data attributes. */
export const Run = styled('span')({
  color: 'var(--run-color, inherit)',

  '&[data-bold="true"]': { fontWeight: 700 },
  '&[data-italic="true"]': { fontStyle: 'italic' },
  '&[data-underlined="true"]': { textDecoration: 'underline' },
  '&[data-strikethrough="true"]': { textDecoration: 'line-through' },
});
