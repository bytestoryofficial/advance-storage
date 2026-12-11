export interface IAssetImportResult {
  upserted: number;
  removed: number;
  /** Items newly linked to their asset. */
  linked: number;
}
