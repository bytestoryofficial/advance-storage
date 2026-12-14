import createNextIntlPlugin from 'next-intl/plugin';
import type { NextConfig } from 'next';

const API_ORIGIN: string = process.env.API_ORIGIN ?? 'http://localhost:3001';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  transpilePackages: ['@advance-storage/shared', '@advance-storage/model-render'],
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${API_ORIGIN}/api/:path*` },
      { source: '/assets/:path*', destination: `${API_ORIGIN}/assets/:path*` },
    ];
  },
};

export default withNextIntl(nextConfig);
