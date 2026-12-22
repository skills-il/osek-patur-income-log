import type { NextConfig } from 'next';

// The Skills IL App page shows the Live demo in an iframe, so the site may frame this App and
// nothing else may. Hosts are written without a scheme (valid CSP, and not outbound traffic).
const FRAME_ANCESTORS = "frame-ancestors 'self' agentskills.co.il *.agentskills.co.il";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: FRAME_ANCESTORS },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
