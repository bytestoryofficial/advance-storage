// ============================================ MUI TOKENS ============================================

export interface IRarityTokens {
  unknown: string;
  common: string;
  uncommon: string;
  rare: string;
  elite: string;
  epic: string;
  secret: string;
  legendary: string;
  prismatic: string;
}

export interface IColorTokens {
  bg: string;
  panel: string;
  card: string;
  hover: string;
  line: string;
  fieldLine: string;
  text: string;
  muted: string;
  subtle: string;
  accent: string;
  accentText: string;
  onAccent: string;
  danger: string;
  sapphire: string;
  matix: string;
  rarity: IRarityTokens;
  placeholder: string;
  success: string;
  prismatic: string;
}

// ============================================ MUI AUGMENTATION ============================================

import type {} from '@mui/material/themeCssVarsAugmentation';
import { ICurrencyTokens, ISurfaceTokens } from './theme.modes';

declare module '@mui/material/styles' {
  interface Palette {
    surface: ISurfaceTokens;
    fieldLine: string;
    accentText: string;
    currency: ICurrencyTokens;
    rarity: IRarityTokens;
    placeholder: string;
    prismatic?: string;
  }

  interface PaletteOptions {
    surface?: ISurfaceTokens;
    fieldLine?: string;
    accentText?: string;
    currency?: ICurrencyTokens;
    rarity?: IRarityTokens;
    placeholder?: string;
    prismatic?: string;
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsVariantOverrides {
    /** Rounded gold call-to-action with a dark arrow circle (the `endIcon`). */
    pill: true;
  }
}
