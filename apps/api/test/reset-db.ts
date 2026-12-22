import { prisma } from '@advance-storage/db';

/** Empties every catalog table, so each test starts from a known, empty state. */
export const resetDb = async (): Promise<void> => {
  await prisma.$executeRaw`
    TRUNCATE user_settings, inventory_item, invite, session, "user", edition_item, item_alias, collection_edition, collection, item, item_asset RESTART IDENTITY CASCADE
  `;
};
