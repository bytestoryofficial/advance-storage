/** Where exported pack files are served */
export const assetUrl = (file: string): string => `/assets/${encodeURIComponent(file)}`;
