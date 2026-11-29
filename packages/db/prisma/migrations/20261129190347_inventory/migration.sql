-- CreateEnum
CREATE TYPE "InventorySource" AS ENUM ('case_opening', 'purchase', 'trade', 'gift', 'event', 'other');

-- CreateTable
CREATE TABLE "inventory_item" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "owner_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "edition_id" UUID,
    "source" "InventorySource" NOT NULL DEFAULT 'other',
    "bought_sapphires" INTEGER,
    "bought_matix" INTEGER,
    "for_sale" BOOLEAN NOT NULL DEFAULT false,
    "ask_sapphires" INTEGER,
    "ask_matix" INTEGER,
    "note" TEXT,
    "acquired_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "inventory_item_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "inventory_item_owner_id_id_idx" ON "inventory_item"("owner_id", "id");

-- CreateIndex
CREATE INDEX "inventory_item_item_id_idx" ON "inventory_item"("item_id");

-- AddForeignKey
ALTER TABLE "inventory_item" ADD CONSTRAINT "inventory_item_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_item" ADD CONSTRAINT "inventory_item_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "item"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_item" ADD CONSTRAINT "inventory_item_edition_id_fkey" FOREIGN KEY ("edition_id") REFERENCES "collection_edition"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Prices are never negative
ALTER TABLE inventory_item
  ADD CONSTRAINT inventory_item_prices_non_negative_chk
    CHECK (
      coalesce(bought_sapphires, 0) >= 0 AND coalesce(bought_matix, 0) >= 0 AND
      coalesce(ask_sapphires, 0) >= 0 AND coalesce(ask_matix, 0) >= 0
    ),
  -- A listed item must have a price in at least one currency
  ADD CONSTRAINT inventory_item_for_sale_has_price_chk
    CHECK (NOT for_sale OR ask_sapphires IS NOT NULL OR ask_matix IS NOT NULL);

-- Clan market: only listed items are indexed, so the index stays small
CREATE INDEX inventory_item_market_idx ON inventory_item (id) WHERE for_sale;
