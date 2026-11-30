/** A fake origin, used only to resolve `next` and see whether it stays on the same site. */
const BASE_ORIGIN: string = 'http://internal.invalid';

/**
 * Where to go after login, from the `?next=` parameter.
 *
 * Only same-site paths are allowed. Without this check, a link like
 * `/login?next=https://evil.example` would send a freshly logged-in clan member
 * to a fake site: an "open redirect", a classic phishing helper.
 *
 * Uses the URL parser instead of string checks: browsers also accept `//evil.example`,
 * `/\evil.example` and `/<tab>/evil.example` (they strip tabs) as links to other hosts,
 * and a list of bad prefixes can't keep up with every such trick.
 */
export const safeRedirectPath = (value: string | null): string => {
  if (!value) return '/';

  try {
    const url: URL = new URL(value, BASE_ORIGIN);
    if (url.origin !== BASE_ORIGIN) return '/';

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return '/';
  }
};
