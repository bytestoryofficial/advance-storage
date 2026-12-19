import type { InferResponseType } from 'hono/client';

import type { apiRouter } from '@/lib/api';

type TListResponse = InferResponseType<typeof apiRouter.inventory.$get, 200>;

export type TInventoryPage = TListResponse;
export type TInventoryItem = TListResponse['items'][number];
export type TInventorySource = TInventoryItem['source'];

/** Which items to show by sale status: everything, only listed, only kept. */
export type TSaleStatus = 'all' | 'for_sale' | 'kept';

/** The inventory filters, as stored in the URL (`?q=bow&status=for_sale`). */
export interface IInventoryFilters {
  /** Empty, or at least 2 characters: shorter text isn't sent to the API. */
  q: string;
  status: TSaleStatus;
}

/** What a row's menu can ask the table to do. */
export type TInventoryAction = 'edit' | 'sell' | 'unlist' | 'delete';

type TOwnedResponse = InferResponseType<typeof apiRouter.inventory.owned.$get, 200>;

export type TOwnedCounts = TOwnedResponse['owned'];

type TProgressResponse = InferResponseType<typeof apiRouter.inventory.progress.$get, 200>;

export type TCollectionProgress = TProgressResponse['collections'][number];

type TSummaryResponse = InferResponseType<typeof apiRouter.inventory.summary.$get, 200>;

/** Total and listed copies: the title count and the status tab counts. */
export type TInventorySummary = TSummaryResponse;
