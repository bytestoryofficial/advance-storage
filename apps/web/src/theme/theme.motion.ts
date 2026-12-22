// ============================================ EASING ============================================

/**
 * The app's one easing curve: a fast start and a long, soft landing.
 * The same curve in the two formats the app needs: a CSS string and Motion's array.
 */
export const EASE_OUT_CSS: string = 'cubic-bezier(.16, 1, .3, 1)';
export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const EASE_IN_OUT_CSS: string = 'cubic-bezier(.76, 0, .24, 1)';

// ============================================ DURATIONS ============================================

/** Milliseconds. Hovers stay in the 300–400 ms range: slow enough to feel smooth, fast enough not to lag. */
export const DURATION_MS = {
  /** Colour and border changes on hover or focus. */
  hover: 300,
  /** Small movements: the arrow in the pill button, the logo lid, the field underline. */
  state: 400,
  /** Page entrance: one element rising into place. */
  entrance: 1200,
  /** Delay between entrance elements, so they arrive one after another. */
  stagger: 150,
  /** One curtain sweep: covering the screen, or lifting off it. */
  curtain: 1100,
  /** How long the logo stays on the covered screen before it starts to fade. */
  logoHold: 150,
  /** The logo's fade-out on the covered screen. */
  logoFade: 500,
  /** The screen dropping down from the top after sign-in. */
  drop: 1100,
  logo: 1500,
} as const;
