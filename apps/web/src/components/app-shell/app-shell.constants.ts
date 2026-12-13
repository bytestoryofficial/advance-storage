// ============================================ TYPES ============================================

export interface INavLink {
  href: string;
  label: string;
  hint: string;
  matches?: readonly string[];
}

// ============================================ CONSTANTS ============================================

export const NAV_LINKS: readonly INavLink[] = [
  {
    href: '/',
    label: 'Catalog',
    hint: 'Cases, bundles, items',
    matches: ['/collections', '/items'],
  },
  { href: '/inventory', label: 'My Inventory', hint: 'Items and purchase prices' },
  // { href: '/market', label: 'Clan Market', hint: 'What clanmates are selling' },
];

export const MOBILE_QUERY: string = '@media (max-width: 700px)';

export const SIDEBAR_WIDTH: number = 260;

export const MARKET_SPRING = { type: 'spring', stiffness: 500, dumping: 40 } as const;
