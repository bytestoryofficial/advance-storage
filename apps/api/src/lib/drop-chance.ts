/** Basis points -> percent: 1 bp = 0.01 %, 10 000 bp = 100 %. */
export const bpToPercent = (bp: number | null): number | null => (bp === null ? null : bp / 100);
