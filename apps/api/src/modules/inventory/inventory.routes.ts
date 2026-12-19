import { HTTPException } from 'hono/http-exception';
import { Hono } from 'hono';

import { requireUser } from '../../middleware/session.js';

import {
  addInventoryItems,
  deleteInventoryItem,
  getCollectionProgress,
  getInventorySummary,
  getOwnedCounts,
  listInventory,
  listMarket,
  updateInventoryItem,
} from './inventory.service.js';

import {
  addInventoryItemsBodySchema,
  inventoryIdParamsSchema,
  listInventoryQuerySchema,
  updateInventoryItemBodySchema,
} from './inventory.schemas.js';

import { validate } from '../../lib/validate.js';

import type {
  ICollectionProgress,
  IInventorySummary,
  TAddResult,
  TOwnedCounts,
  TUpdateResult,
} from './inventory.types.js';
import { type IAppEnv } from '../../types.js';

/**
 * The logged-in member's own items. Every query is scoped to `ownerId`:
 * someone else's item answers 404, exactly like one that doesn't exist.
 */
export const inventoryRoutes = new Hono<IAppEnv>()
  .get('/', requireUser, validate('query', listInventoryQuerySchema), async (context) => {
    const userId = context.get('user').id;
    const query = context.req.valid('query');
    const list = await listInventory(userId, query);

    return context.json(list, 200);
  })
  .get('/owned', requireUser, async (context) => {
    const userId = context.get('user').id;
    const owned: TOwnedCounts = await getOwnedCounts(userId);

    context.header('Cache-Control', 'private, no-store');

    return context.json({ owned }, 200);
  })
  .get('/summary', requireUser, async (context) => {
    const userId = context.get('user').id;

    const summary: IInventorySummary = await getInventorySummary(userId);

    context.header('Cache-Control', 'private, no-store');

    return context.json(summary, 200);
  })
  .get('/progress', requireUser, async (context) => {
    const userId = context.get('user').id;
    const collections: ICollectionProgress[] = await getCollectionProgress(userId);

    context.header('Cache-Control', 'private, no-store');

    return context.json({ collections }, 200);
  })
  .post('/', requireUser, validate('json', addInventoryItemsBodySchema), async (context) => {
    const userId: string = context.get('user').id;
    const payload = context.req.valid('json');

    const result: TAddResult = await addInventoryItems(userId, payload);

    if (!result.ok) {
      const message: string =
        result.reason === 'unknown_item'
          ? 'This item does not exist in the catalog'
          : 'This item does not drop from the chosen edition';

      throw new HTTPException(400, { message });
    }

    return context.json({ items: result.items }, 201);
  })
  .patch(
    '/:id',
    requireUser,
    validate('param', inventoryIdParamsSchema),
    validate('json', updateInventoryItemBodySchema),
    async (context) => {
      const { id } = context.req.valid('param');
      const userId: string = context.get('user').id;
      const payload = context.req.valid('json');

      const result: TUpdateResult = await updateInventoryItem(userId, id, payload);

      if (!result.ok) {
        if (result.reason === 'not_found')
          throw new HTTPException(404, { message: `Inventory item ${id} not found` });

        throw new HTTPException(400, {
          message: 'A listed item needs a price in sapphires, matix or both',
        });
      }

      return context.json({ item: result.item });
    },
  )
  .delete('/:id', requireUser, validate('param', inventoryIdParamsSchema), async (context) => {
    const { id } = context.req.valid('param');
    const userId: string = context.get('user').id;

    const deleted: boolean = await deleteInventoryItem(userId, id);

    if (!deleted) throw new HTTPException(404, { message: `Inventory item ${id} not found` });

    return context.body(null, 204);
  });

/** The clan market: every listed item, visible to every member. */
export const marketRoutes = new Hono<IAppEnv>().get(
  '/',
  requireUser,
  validate('query', listInventoryQuerySchema),
  async (context) => {
    const query = context.req.valid('query');
    const result = await listMarket(query);

    return context.json(result);
  },
);
