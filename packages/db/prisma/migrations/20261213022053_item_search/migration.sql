-- This is an empty migration.-- Trigram indexes make "contains" searches (ILIKE '%text%') indexable
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX "item_name_ru_trgm_idx" ON "item" USING gin ("name_ru" gin_trgm_ops);
CREATE INDEX "item_nexo_id_trgm_idx" ON "item" USING gin ("nexo_id" gin_trgm_ops);
