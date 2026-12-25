/**
 * The item page's entrance order: each block rises in one stagger step after the previous.
 * One list, so the order is easy to change and no two blocks take the same slot.
 */
export const ITEM_ENTRANCE_SLOT = {
  breadcrumbs: 0,
  stage: 1,
  title: 2,
  rarity: 3,
  owned: 4,
  drops: 5,
  facts: 6,
  lore: 7,
  related: 8,
} as const;
