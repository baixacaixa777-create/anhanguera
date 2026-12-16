/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['ui-avatars.com', 'sedconsultas.com'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/', destination: '/portal.html' },
        { source: '/resultado', destination: '/resultado.html' },
        { source: '/validar', destination: '/validar.html' },
      ],
      afterFiles: [],
      fallback: [],
    }
  },
}

module.exports = nextConfig
