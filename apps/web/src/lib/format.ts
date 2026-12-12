const percentFormat: Intl.NumberFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });

/** `2.5`-> `2.5%`; unknown chance -> an em dash. */
export const formatChance = (percent: number | null): string =>
  percent === null ? '—' : `${percentFormat.format(percent)}%`;

/** `pluralize(1, 'item')` -> `1 item`, `pluralize(3, 'item')` -> `3 items`. */
export const pluralize = (
  count: number,
  singular: string,
  plural: string = `${singular}s`,
): string => `${count} ${count === 1 ? singular : plural}`;
