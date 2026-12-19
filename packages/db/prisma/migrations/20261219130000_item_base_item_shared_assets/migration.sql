-- The vanilla item an item is built on (e.g. `minecraft:grass_block`): its fallback icon
ALTER TABLE "item" ADD COLUMN "base_item" TEXT;

-- Several items may share one asset, e.g. three region vouchers on one vanilla grass block
DROP INDEX "item_asset_key_key";
CREATE INDEX "item_asset_key_idx" ON "item"("asset_key");
