import { PackError } from './errors';
import { itemDefinitionSchema, pickDefaultModel } from './item-definition';
import { readItemTints } from './item-tints';
import { resolveModel } from './model-resolver';
import { readJson, type IPackFiles } from './pack-files';
import type { IPackEntry } from './resolve-pack';

// ============================================ CONSTANTS ============================================

const VANILLA_PREFIX: string = 'minecraft:';

// ============================================ PUBLIC API ============================================

/**
 * Entries for plain vanilla items, e.g. `minecraft:grass_block`, keyed by their item id.
 * They're the fallback icons for catalog items with no custom model (crate keys, vouchers).
 *
 * `files` must include the vanilla client (see `layerPackFiles`): the server pack alone
 * doesn't ship vanilla models or textures. Item tints (grass, constant) travel with the entry.
 *
 * @param files - Server pack layered over the vanilla client.
 * @param itemIds - Vanilla item ids, with or without the `minecraft:` prefix.
 */
export const resolveVanillaItems = (files: IPackFiles, itemIds: readonly string[]): IPackEntry[] =>
  [...new Set(itemIds.map((id: string) => id.replace(/^minecraft:/, '')))].map(
    (id: string): IPackEntry => {
      const key: string = `${VANILLA_PREFIX}${id}`;
      const base = { key, itemId: key, customModelData: null };

      try {
        const definition = readJson(
          files,
          `assets/minecraft/items/${id}.json`,
          itemDefinitionSchema,
        );

        if (!definition) return { ...base, result: { ok: false, reason: 'not a vanilla item' } };

        const pick = pickDefaultModel(definition.model);

        if ('unsupported' in pick) {
          return { ...base, result: { ok: false, reason: `unsupported: ${pick.unsupported}` } };
        }

        const tints = readItemTints(files, definition.model);

        return {
          ...base,
          ...(tints.length > 0 ? { tints } : {}),
          result: { ok: true, model: resolveModel(files, pick.modelId) },
        };
      } catch (error: unknown) {
        if (error instanceof PackError)
          return { ...base, result: { ok: false, reason: error.message } };

        throw error;
      }
    },
  );
