'use client';

import { useTranslations } from 'next-intl';

import type { TEnchantmentKey } from '../../../items.types';

import { prettifyId } from './lore.constants';

// ============================================ HOOK ============================================

/**
 * An enchantment's name in the page's language, from its id.
 * Ids the messages don't know (newer versions, plugins) get a readable form of the id.
 *
 * @example const nameOf = useEnchantmentName(); nameOf('sharpness'); // «Острота» in Russian
 */
export const useEnchantmentName = (): ((id: string) => string) => {
  const t = useTranslations('item.enchantment');

  return (id: string): string => {
    const key = id as TEnchantmentKey;

    return t.has(key) ? t(key) : prettifyId(id);
  };
};
