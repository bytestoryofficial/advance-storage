/*
  Warnings:

  - A unique constraint covering the columns `[asset_key]` on the table `item` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "item" ADD COLUMN     "asset_key" TEXT;

-- CreateTable
CREATE TABLE "item_asset" (
    "key" TEXT NOT NULL,
    "kind" "ModelKind" NOT NULL,
    "icon_file" TEXT,
    "model_file" TEXT,
    "animated" BOOLEAN NOT NULL DEFAULT false,
    "custom_model_data" INTEGER,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "item_asset_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "item_asset_key_key" ON "item"("asset_key");

-- AddForeignKey
ALTER TABLE "item" ADD CONSTRAINT "item_asset_key_fkey" FOREIGN KEY ("asset_key") REFERENCES "item_asset"("key") ON DELETE SET NULL ON UPDATE CASCADE;

-- A flat asset always has an icon and never a model; a 3D asset always has a model
ALTER TABLE "item_asset"
  ADD CONSTRAINT "item_asset_files_match_kind" CHECK (
    ("kind" = 'flat' AND "icon_file" IS NOT NULL AND "model_file" IS NULL)
    OR ("kind" = '3d' AND "model_file" IS NOT NULL)
  );

-- File names are built into disk paths by the asset route: only content-hashed names are allowed
ALTER TABLE "item_asset"
  ADD CONSTRAINT "item_asset_icon_file_format" CHECK ("icon_file" ~ '^[0-9a-f]{16}\.png$'),
  ADD CONSTRAINT "item_asset_model_file_format" CHECK ("model_file" ~ '^[0-9a-f]{16}\.json$');
