/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  async rewrites() {
    // Proxy /api/v1/admin to backendadmin.niklo.co (cloud BFF) or local ADMIN_SERVICE_URL if specified
    const targetService =
      process.env.ADMIN_SERVICE_URL ||
      'https://backendadmin.niklo.co';

    const targetBase = targetService.replace(/\/+$/, '');

    return [
      {
        source: '/api/v1/admin/:path*',
        destination: targetBase.endsWith('/api/v1/admin')
          ? `${targetBase}/:path*`
          : targetBase.endsWith('/api/v1')
          ? `${targetBase}/admin/:path*`
          : `${targetBase}/api/v1/admin/:path*`,
      },
      {
        source: '/api/v1/bus/:path*',
        destination: `${targetBase}/api/v1/bus/:path*`,
      },
    ];
  },
};

export default nextConfig;
