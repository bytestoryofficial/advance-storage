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

// ============================= FORMAT: PRICE ================================/

const amountFormat: Intl.NumberFormat = new Intl.NumberFormat('en');

/** A price in two currencies; either part may be missing. */
export interface IPrice {
  sapphires: number | null;
  matix: number | null;
}

/** `{ 120, 3 }` -> `120 sapphires + 3 matix`; nothing -> an em dash. */
export const formatPrice = ({ sapphires, matix }: IPrice): string => {
  const parts: string[] = [];

  if (sapphires !== null)
    parts.push(`${amountFormat.format(sapphires)} ${sapphires === 1 ? 'sapphire' : 'sapphires'}`);
  if (matix !== null) parts.push(`${amountFormat.format(matix)} matix`);

  return parts.length > 0 ? parts.join(' + ') : '—';
};

// ============================= FORMAT: DATES ================================/

const dateFormat: Intl.DateTimeFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium' });

/** An ISO date string from the API -> `Dec 12, 2026`. */
export const formatDate = (iso: string): string => dateFormat.format(new Date(iso));
