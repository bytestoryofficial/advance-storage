import { z } from 'zod';

// ============================================ TYPES ============================================

export type TModelPick = { modelId: string } | { unsupported: string };

export interface ICustomModelDataVariant {
  threshold: number;
  pick: TModelPick;
}

const MAX_DEPTH: number = 16;

// ============================================ SCHEMAS ============================================

const nodeSchema = z.looseObject({ type: z.string() });
const modelNodeSchema = z.looseObject({ model: z.string() });
const compositeSchema = z.looseObject({ models: z.array(z.unknown()) });
const conditionSchema = z.looseObject({ on_false: z.unknown() });
const selectSchema = z.looseObject({
  fallback: z.unknown().optional(),
  cases: z.array(z.looseObject({ model: z.unknown() })).default([]),
});
const rangeSchema = z.looseObject({
  property: z.string().optional(),
  fallback: z.unknown().optional(),
  entries: z.array(z.looseObject({ threshold: z.number(), model: z.unknown() })).default([]),
});

export const itemDefinitionSchema = z.looseObject({ model: z.unknown() });

// ============================================ LOGIC ============================================

/**
 * Follows the branch the game shows when no special state applies:
 * the item lying in an inventory, not being used, not charged, not broken.
 */
export const pickDefaultModel = (node: unknown, depth: number = 0): TModelPick => {
  if (depth > MAX_DEPTH) return { unsupported: 'nesting too deep' };

  const parsed = nodeSchema.safeParse(node);
  if (!parsed.success) return { unsupported: 'invalid model node' };

  const type: string = parsed.data.type.replace(/^minecraft:/, '');
  const next = (child: unknown): TModelPick =>
    child === undefined
      ? { unsupported: `${type} without a default` }
      : pickDefaultModel(child, depth + 1);

  switch (type) {
    case 'model': {
      const result = modelNodeSchema.safeParse(node);
      return result.success
        ? { modelId: result.data.model }
        : { unsupported: 'model without a path' };
    }
    case 'composite':
      return next(compositeSchema.safeParse(node).data?.models[0]);
    case 'condition':
      return next(conditionSchema.safeParse(node).data?.on_false);
    case 'select': {
      const data = selectSchema.safeParse(node).data;
      return next(data?.fallback ?? data?.cases[0]?.model);
    }
    case 'range_dispatch': {
      const data = rangeSchema.safeParse(node).data;
      return next(data?.fallback ?? data?.entries[0]?.model);
    }
    default:
      return { unsupported: type };
  }
};

/** Legacy items: a vanilla item whose definition dispatches on `custom_model_data`. */
export const listCustomModelDataVariants = (root: unknown): ICustomModelDataVariant[] => {
  const type: string | undefined = nodeSchema.safeParse(root).data?.type.replace(/^minecraft:/, '');
  if (type !== 'range_dispatch') return [];

  const data = rangeSchema.safeParse(root).data;
  if (data?.property?.replace(/^minecraft:/, '') !== 'custom_model_data') return [];

  return data.entries.map((entry) => ({
    threshold: entry.threshold,
    pick: pickDefaultModel(entry.model),
  }));
};
