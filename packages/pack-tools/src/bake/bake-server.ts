/**
 * A throwaway local server for `bake`: the bundled page script plus the exported pack files.
 * Bound to localhost on a free port, stopped as soon as baking ends.
 */

import { join } from 'node:path';

// ============================================ CONSTANTS ============================================

/** Only content-hashed names from the export: nothing else on disk is reachable. */
const ASSET_FILE: RegExp = /^[0-9a-f]{16}\.(png|json)$/;

const ASSETS_PREFIX: string = '/assets/';

const PAGE_HTML: string =
  '<!doctype html><html><head><meta charset="utf-8"><title>bake</title></head>' +
  '<body><script type="module" src="/bake.js"></script></body></html>';

// ============================================ TYPES ============================================

export interface IBakeServer {
  url: string;
  stop: () => Promise<void>;
}

// ============================================ SERVER ============================================

/** Bundles the page script in memory and starts serving it, with the pack files from `filesDir`. */
export const startBakeServer = async (filesDir: string): Promise<IBakeServer> => {
  const build = await Bun.build({
    entrypoints: [join(import.meta.dirname, 'bake-page.ts')],
    target: 'browser',
  });

  if (!build.success) throw new AggregateError(build.logs, 'Bake page build failed');

  const script: string = await build.outputs[0]!.text();

  const server = Bun.serve({
    // Localhost only (never the network), on any free port the OS picks
    hostname: '127.0.0.1',
    port: 0,
    fetch: async (request: Request): Promise<Response> => {
      const { pathname } = new URL(request.url);

      if (pathname === '/') {
        return new Response(PAGE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }

      if (pathname === '/bake.js') {
        return new Response(script, {
          headers: { 'Content-Type': 'text/javascript; charset=utf-8' },
        });
      }

      const name: string = pathname.startsWith(ASSETS_PREFIX)
        ? pathname.slice(ASSETS_PREFIX.length)
        : '';
      const file = ASSET_FILE.test(name) ? Bun.file(join(filesDir, name)) : null;

      return file && (await file.exists())
        ? new Response(file)
        : new Response('Not found', { status: 404 });
    },
  });

  return {
    url: `http://127.0.0.1:${server.port}/`,
    // `true`: close open connections too, so the process can exit right away
    stop: () => server.stop(true),
  };
};
