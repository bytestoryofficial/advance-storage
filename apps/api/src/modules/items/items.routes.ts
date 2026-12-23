import { HTTPException } from 'hono/http-exception';
import { Hono } from 'hono';

import {
  itemIdParamsSchema,
  kindCountsQuerySchema,
  listItemsQuerySchema,
} from './items.schemas.js';
import { countItemsByKind, getItemById, getShowcase, listItems } from './items.service.js';

import { validate } from '../../lib/validate.js';

import type { IItemDetails, IItemsPage, IKindCounts, IShowcase } from './items.types.js';
import { decodeCursor, type ICursor } from './item.cursor.js';
import type { IAppEnv } from '../../types.js';

/**
 * Catalog items. Only HTTP concerns live here: validation, status codes, JSON.
 * The data access is in `items.service.ts`, so it can be reused by the worker or tests.
 *
 * Type is inferred on purpose: an explicit `Hono<IAppEnv>` would erase the route types used by `hc`.
 */
export const itemRoutes = new Hono<IAppEnv>()
  .get('/', validate('query', listItemsQuerySchema), async (context) => {
    const query = context.req.valid('query');
    const cursor: ICursor | null = query.cursor ? decodeCursor(query.cursor, query.sort) : null;

    if (query.cursor && !cursor) throw new HTTPException(400, { message: 'Invalid cursor' });

    const page: IItemsPage = await listItems(query, cursor);
    return context.json(page);
  })
  .get('/showcase', async (context) => {
    const showcase: IShowcase = await getShowcase();

    context.header('Cache-Control', 'public, max-age=300');

    return context.json(showcase, 200);
  })
  .get('/kinds', validate('query', kindCountsQuerySchema), async (context) => {
    const counts: IKindCounts = await countItemsByKind(context.req.valid('query'));
    return context.json(counts);
  })
  .get('/:id', validate('param', itemIdParamsSchema), async (context) => {
    const { id } = context.req.valid('param');
    const item: IItemDetails | null = await getItemById(id);

    if (!item) {
      throw new HTTPException(404, { message: `Item ${id} not found` });
    }

    return context.json(item);
  });
