-- AlterTable
ALTER TABLE "item" ADD COLUMN     "enchantments" JSONB,
ADD COLUMN     "lore" JSONB,
ADD COLUMN     "lore_lines" JSONB;
