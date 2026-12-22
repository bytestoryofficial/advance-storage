import type { IColorTokens } from './theme.types';

export const darkTokens: IColorTokens = {
  bg: '#0F1013',
  panel: '#17181C',
  card: '#1F2026',
  hover: '#272830',
  line: '#2E3038',
  fieldLine: '#6E6F7B',
  text: '#ECECF1',
  muted: '#9B9CA8',
  subtle: '#6E6F7B',
  accent: '#F2B63C',
  accentText: '#F2B63C',
  onAccent: '#0B0C0E',
  danger: '#F0524F',
  sapphire: '#5B8DEF',
  matix: '#FF9F43',
  rarity: {
    unknown: '#6E6F7B',
    common: '#9D9D9D',
    uncommon: '#5E98D9',
    rare: '#6B85FF',
    elite: '#9B6BFF',
    epic: '#D946EF',
    secret: '#F0524F',
    legendary: '#E4AE39',
  },
  placeholder: '#585964',
  success: '#3DDC6E',
};

export const lightTokens: IColorTokens = {
  bg: '#F4F5F7',
  panel: '#FFFFFF',
  card: '#FFFFFF',
  hover: '#E4E6EA',
  line: '#CDD0D6',
  fieldLine: '#82848F',
  text: '#16171B',
  muted: '#5B5D68',
  subtle: '#82848F',
  accent: '#F2B63C',
  accentText: '#A16207',
  onAccent: '#0B0C0E',
  danger: '#C62828',
  sapphire: '#2557C9',
  matix: '#C2410C',
  rarity: {
    unknown: '#82848F',
    common: '#5B5D68',
    uncommon: '#2F6DB0',
    rare: '#2F4FD6',
    elite: '#6D28D9',
    epic: '#A21CAF',
    secret: '#C62828',
    legendary: '#A16207',
  },
  placeholder: '#9A9CA6',
  success: '#15803D',
};

export interface ISurfaceTokens {
  panel: string;
  card: string;
  hover: string;
}

export interface ICurrencyTokens {
  sapphire: string;
  matix: string;
}
