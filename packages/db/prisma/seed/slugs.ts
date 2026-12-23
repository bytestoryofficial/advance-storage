export const SEED_FILE_URL: URL = new URL('../../seed/advance-storage.seed.json', import.meta.url);

export const SET_SLUGS: ReadonlySet<string> = new Set(['halloween_2024']);

export const ITEM_KINDS_FILE_URL: URL = new URL('../../seed/item-kinds.json', import.meta.url);

// ============================================ EXTRA CASES ============================================

/** Cases dumped from the game: which file holds each case's `/give` lines. */
export const DUMP_CASES_FILE_URL: URL = new URL('../../seed/dump-cases.json', import.meta.url);

/** Folder the `file` paths in `dump-cases.json` are relative to. */
export const DUMPS_DIR_URL: URL = new URL('../../seed/', import.meta.url);

/** Russian names of vanilla items, for dump items that have no custom name. */
export const VANILLA_NAMES_FILE_URL: URL = new URL(
  '../../seed/vanilla-names.json',
  import.meta.url,
);

/** Real contents and missing names for pack-set cases that have no dump. */
export const PAGE_CASES_FILE_URL: URL = new URL('../../seed/page-cases.json', import.meta.url);

export const ITEM_RARITIES_FILE_URL: URL = new URL(
  '../../seed/item-rarities.json',
  import.meta.url,
);
