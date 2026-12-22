import { withSentryConfig } from '@sentry/nextjs/config';
import createNextIntlPlugin from 'next-intl/plugin';
import type { NextConfig } from 'next';
import path from 'node:path';

const API_ORIGIN: string = process.env.API_ORIGIN ?? 'http://localhost:3001';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  output: 'standalone',
  outputFileTracingRoot: path.resolve(process.cwd(), '../..'),
  transpilePackages: ['@advance-storage/shared', '@advance-storage/model-render'],
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${API_ORIGIN}/api/:path*` },
      { source: '/assets/:path*', destination: `${API_ORIGIN}/assets/:path*` },
    ];
  },
};

export default withSentryConfig(withNextIntl(nextConfig), {
  org: 'bytestory',
  project: 'advance-storage-web',
  silent: !process.env.CI,
});
