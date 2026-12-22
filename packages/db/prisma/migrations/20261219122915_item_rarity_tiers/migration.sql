ALTER TYPE "ItemRarity" RENAME TO "ItemRarity_old";

CREATE TYPE "ItemRarity" AS ENUM ('unknown', 'common', 'uncommon', 'rare', 'elite', 'epic', 'secret', 'legendary');

ALTER TABLE "item" ALTER COLUMN "rarity" DROP DEFAULT;
ALTER TABLE "item" ALTER COLUMN "rarity" TYPE "ItemRarity"
  USING (CASE "rarity"::text WHEN 'mythic' THEN 'legendary' ELSE "rarity"::text END)::"ItemRarity";
ALTER TABLE "item" ALTER COLUMN "rarity" SET DEFAULT 'unknown';

DROP TYPE "ItemRarity_old";
