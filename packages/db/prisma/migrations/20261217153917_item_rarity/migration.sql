-- CreateEnum
CREATE TYPE "ItemRarity" AS ENUM ('unknown', 'common', 'rare', 'epic', 'legendary', 'mythic');

-- AlterTable
ALTER TABLE "item" ADD COLUMN     "rarity" "ItemRarity" NOT NULL DEFAULT 'unknown';
