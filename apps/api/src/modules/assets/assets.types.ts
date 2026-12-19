export interface IAssetImportResult {
  upserted: number;
  removed: number;
  /** Items newly linked to their asset. */
  linked: number;
  /** Items newly linked through an alias (dumped EI items, crate keys, legacy items). */
  linkedByAlias: number;
  /** Items newly given their base item's vanilla icon, because they have no custom one. */
  linkedVanilla: number;
}
