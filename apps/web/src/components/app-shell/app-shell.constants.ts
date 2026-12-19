// ============================================ TYPES ============================================

/** Keys of the `nav` messages that name a section. */
export type TNavLabelKey = 'catalog' | 'inventory' | 'market';

export interface INavLink {
  // The section's name, as a key of the `nav` messages.
  labelKey: TNavLabelKey;
  // Where it goes. `null`: not built yet.
  href: string | null;
  // Other routes that belong to this section, so it stays highlighted there too.
  matches?: readonly string[];
}

// ============================================ CONSTANTS ============================================

export const NAV_LINKS: readonly INavLink[] = [
  { labelKey: 'catalog', href: '/', matches: ['/collections', '/items'] },
  { labelKey: 'inventory', href: '/inventory' },
  { labelKey: 'market', href: null },
];

/** Widest the content gets on big screens; the header, main and footer all align to it. */
export const CONTENT_MAX_WIDTH_PX: number = 1760;

export const HEADER_HEIGHT_PX: number = 88;

export const TICKER_HEIGHT_PX: number = 44;
