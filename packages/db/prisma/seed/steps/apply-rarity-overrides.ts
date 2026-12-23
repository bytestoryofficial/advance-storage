import type { TItemRarityOverrides } from '../contract';
import type { TTx } from '../types';

/**
 * Sets the hand-picked rarities. Runs after every other step, so a dump can't overwrite them.
 *
 * @throws If a key matches no item: a typo would otherwise be ignored silently.
 */
export const applyRarityOverrides = async (
  tx: TTx,
  overrides: TItemRarityOverrides,
): Promise<number> => {
  let updated: number = 0;

  for (const [key, rarity] of Object.entries(overrides)) {
    const [kind, id] = key.split(/:(.*)/s) as ['ei' | 'nexo', string];
    const where = kind === 'ei' ? { eiId: id } : { nexoId: id };

    const { count } = await tx.item.updateMany({ where, data: { rarity } });

    if (count === 0) throw new Error(`item-rarities.json: no item matches ${key}`);

    updated += count;
  }

  return updated;
};
