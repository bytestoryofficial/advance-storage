import type { TManifest, TManifestEntry } from '@advance-storage/pack-tools/manifest';
import { prisma } from '@advance-storage/db';

import { AssetImportError } from '../../lib/errors.js';

import type { IAssetImportResult } from './assets.types.js';

// ============================================ CONSTANTS ============================================

/** Interactive transactions default to 5s. */
const IMPORT_TIMEOUT_MS: number = 30_000;

// ============================================ PUBLIC API ============================================

/**
 * Syncs the `item_asset` table with an exported pack manifest in one transaction.
 *
 * 1. upserted: Upserts every asset in the manifest. Unchanged rows are skipped
 * 2. removed: Deletes assets that are no longer in manifest
 * 3. linked: Links items that have no asset yet to their asset by `nexo:<nexo_id>`
 *
 * All or nothing: if any step fails -> table stays as it was.
 *
 * Legacy items with no `nexo_id` are not linked here
 *
 * @param manifest - An already validated manifest
 * @returns – How many were inserted or changed, removed and linked -> {upserted, removed, linked}
 * @throws {AssetImportError} – If the manifest has no items
 */
export const importAssets = async (manifest: TManifest): Promise<IAssetImportResult> => {
  const items = Object.entries(manifest.items);

  const rows = items.map(([key, entry]: [string, TManifestEntry]) => ({
    key,
    kind: entry.kind,
    icon_file: entry.icon,
    model_file: entry.model,
    animated: entry.animated,
    custom_model_data: entry.customModelData,
  }));

  if (rows.length === 0)
    throw new AssetImportError('The manifest has no items: refusing to delete every asset');

  const payload: string = JSON.stringify(rows);
  const keys: string[] = rows.map((row) => row.key);

  return prisma.$transaction(
    async (tx) => {
      // 1. Upsert: `jsonb_to_recordset` turns the JSON array `payload` into a table of typed rows.
      // Updates moves only on a real change.
      const upserted: number = await tx.$executeRaw`
      INSERT INTO "item_asset" ("key", "kind", "icon_file", "model_file", "animated", "custom_model_data", "updated_at")
      SELECT r."key", r."kind"::"ModelKind", r."icon_file", r."model_file", r."animated", r."custom_model_data", now()
      FROM jsonb_to_recordset(${payload}::jsonb) AS r(
        "key" text, "kind" text, "icon_file" text, "model_file" text, "animated" boolean, "custom_model_data" int
      )
      ON CONFLICT ("key") DO UPDATE SET
        "kind" = EXCLUDED."kind",
        "icon_file" = EXCLUDED."icon_file",
        "model_file" = EXCLUDED."model_file",
        "animated" = EXCLUDED."animated",
        "custom_model_data" = EXCLUDED."custom_model_data",
        "updated_at" = EXCLUDED."updated_at"
      WHERE ("item_asset"."kind", "item_asset"."icon_file", "item_asset"."model_file",
             "item_asset"."animated", "item_asset"."custom_model_data")
      IS DISTINCT FROM
            (EXCLUDED."kind", EXCLUDED."icon_file", EXCLUDED."model_file",
             EXCLUDED."animated", EXCLUDED."custom_model_data")
    `;

      // 2. Remove: remove assets the new pack no longer has.
      // Items pointing to them get `asset_key=NULL` for re-links if they come back
      const removed: number = await tx.$executeRaw`
      DELETE FROM "item_asset" WHERE "key" <> ALL(${keys}::text[])
    `;

      // 3. Link items w/o an asset. Asset keys for Nexo items are `nexo:<nexo_id>`.
      // Items that already have an asset are left alone, so a manual override survives re-imports.
      const linked: number = await tx.$executeRaw`
      UPDATE "item" AS i
      SET "asset_key" = m."key"
      FROM (
        SELECT candidate."id", min(a."key") AS "key"
        FROM "item" AS candidate
        JOIN "item_asset" AS a
          ON a."key" LIKE 'nexo:%'
          AND regexp_replace(a."key", '^.*[:/]', '') = candidate."nexo_id"
          WHERE candidate."asset_key" IS NULL
          AND candidate."nexo_id" IS NOT NULL
        GROUP BY candidate."id"
        HAVING count(*) = 1
      ) AS m
      WHERE i."id" = m."id"
    `;

      return { upserted, removed, linked };
    },
    { timeout: IMPORT_TIMEOUT_MS },
  );
};
