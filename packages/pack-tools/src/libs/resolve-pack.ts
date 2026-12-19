import { resolveModel, type TResolvedModel } from './model-resolver';
import { readJson, type IPackFiles } from './pack-files';
import { PackError } from './errors';
import type { TItemTints } from './item-tints';
import {
  itemDefinitionSchema,
  listCustomModelDataVariants,
  pickDefaultModel,
  type TModelPick,
} from './item-definition';

// ============================================ TYPES ============================================

export interface IPackEntry {
  key: string;
  itemId: string;
  customModelData: number | null;
  /** Colours for tinted faces / layers, by tint index (vanilla items only, e.g. grass). */
  tints?: TItemTints;
  result: { ok: true; model: TResolvedModel } | { ok: false; reason: string };
}

// ============================================ CONSTANTS ============================================

const ITEM_FILE: RegExp = /^assets\/([^/]+)\/items\/(.+)\.json$/;

// ============================================ LOGIC ============================================

const resolvePick = (files: IPackFiles, pick: TModelPick): IPackEntry['result'] => {
  if ('unsupported' in pick) return { ok: false, reason: `unsupported: ${pick.unsupported}` };

  try {
    return { ok: true, model: resolveModel(files, pick.modelId) };
  } catch (error: unknown) {
    if (error instanceof PackError) return { ok: false, reason: error.message };

    throw error;
  }
};

/**
 * Custom items only: every non-vanilla item definition,
 * plus each `custom_model_data` variant of a vanilla one. Plain vanilla overrides are skipped.
 */
export const resolvePack = (files: IPackFiles): IPackEntry[] => {
  const entries: IPackEntry[] = [];

  for (const path of files.list('assets/')) {
    const match: RegExpExecArray | null = ITEM_FILE.exec(path);

    if (!match) continue;

    const [, namespace, id] = match;
    const itemId: string = `${namespace}:${id}`;
    const definition = readJson(files, path, itemDefinitionSchema);

    if (!definition) continue;

    if (namespace !== 'minecraft') {
      entries.push({
        key: itemId,
        itemId,
        customModelData: null,
        result: resolvePick(files, pickDefaultModel(definition.model)),
      });
      continue;
    }

    for (const variant of listCustomModelDataVariants(definition.model)) {
      entries.push({
        key: `${itemId}#cmd=${variant.threshold}`,
        itemId,
        customModelData: variant.threshold,
        result: resolvePick(files, variant.pick),
      });
    }
  }

  return entries.sort((a: IPackEntry, b: IPackEntry) => a.key.localeCompare(b.key));
};
